const API_URL = "http://localhost:5000/api/chat";

const chatWindow = document.getElementById("chatWindow");
const form = document.getElementById("composerForm");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const statusText = document.getElementById("statusText");
const hexMark = document.getElementById("hexMark");

let messages = [];
let loading = false;

function addBubble(role, content) {
  const row = document.createElement("div");
  row.className = `bubble-row ${role}`;
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = content;
  row.appendChild(bubble);
  chatWindow.appendChild(row);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return row;
}

function addTypingBubble() {
  const row = document.createElement("div");
  row.className = "bubble-row assistant";
  row.id = "typingRow";
  row.innerHTML = `<div class="bubble assistant typing"><span></span><span></span><span></span></div>`;
  chatWindow.appendChild(row);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function removeTypingBubble() {
  document.getElementById("typingRow")?.remove();
}

function setLoading(isLoading) {
  loading = isLoading;
  sendBtn.disabled = isLoading || !input.value.trim();
  input.disabled = isLoading;
  hexMark.classList.toggle("pulsing", isLoading);
  statusText.textContent = isLoading ? "thinking…" : "online";
}

async function sendMessage(e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || loading) return;

  addBubble("user", text);
  messages.push({ role: "user", content: text });
  input.value = "";
  setLoading(true);
  addTypingBubble();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    const data = await res.json();
    removeTypingBubble();
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    addBubble("assistant", data.reply);
    messages.push({ role: "assistant", content: data.reply });
  } catch (err) {
    removeTypingBubble();
    const row = document.createElement("div");
    row.className = "error-banner";
    row.textContent = `⚠ ${err.message}`;
    chatWindow.appendChild(row);
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", sendMessage);
input.addEventListener("input", () => {
  sendBtn.disabled = loading || !input.value.trim();
});

// Welcome message
addBubble("assistant", "Hey! I'm Nova. Ask me anything — I'm listening.");
