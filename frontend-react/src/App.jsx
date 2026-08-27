import React, { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:5000/api/chat";

const WELCOME = {
  role: "assistant",
  content: "Hey! I'm Nova. Ask me anything — I'm listening.",
};

function HexMark({ pulsing }) {
  return (
    <svg
      className={`hex-mark ${pulsing ? "pulsing" : ""}`}
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5" />
      <circle cx="20" cy="20" r="4.5" className="hex-dot" />
    </svg>
  );
}

export default function App() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m !== WELCOME)
            .map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <HexMark pulsing={loading} />
        <div>
          <h1>Nova</h1>
          <p className="subtitle">{loading ? "thinking…" : "online"}</p>
        </div>
      </header>

      <main className="chat-window" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble-row ${m.role}`}>
            <div className={`bubble ${m.role}`}>{m.content}</div>
          </div>
        ))}
        {loading && (
          <div className="bubble-row assistant">
            <div className="bubble assistant typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        {error && <div className="error-banner">⚠ {error}</div>}
      </main>

      <form className="composer" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type a message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M3 11.5 21 3l-6.5 18-3.2-7.3L3 11.5Z" fill="currentColor" />
          </svg>
        </button>
      </form>
    </div>
  );
}
