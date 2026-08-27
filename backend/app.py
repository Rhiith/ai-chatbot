"""
AI Chatbot Backend
------------------
Simple Flask API that takes chat messages from the frontend (React or
vanilla HTML/JS) and forwards them to an LLM (OpenAI by default).

Run:
    pip install -r requirements.txt
    cp .env.example .env      # then add your API key
    python app.py

Endpoint:
    POST /api/chat
    body: { "messages": [{"role": "user", "content": "hi"}, ...] }
    returns: { "reply": "..." }
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)  # allows the React/HTML frontend (different port) to call this API

PROVIDER = os.getenv("LLM_PROVIDER", "openai").lower()  # "openai" or "gemini"
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

SYSTEM_PROMPT = (
    "You are a friendly, helpful AI assistant. Keep answers clear and concise."
)


def call_openai(messages):
    from openai import OpenAI

    client = OpenAI(api_key=OPENAI_API_KEY)
    full_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=full_messages,
        temperature=0.7,
    )
    return response.choices[0].message.content


def call_gemini(messages):
    import google.generativeai as genai

    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel(GEMINI_MODEL, system_instruction=SYSTEM_PROMPT)

    # Gemini expects "user"/"model" roles instead of "user"/"assistant"
    history = []
    for m in messages[:-1]:
        role = "user" if m["role"] == "user" else "model"
        history.append({"role": role, "parts": [m["content"]]})

    chat = model.start_chat(history=history)
    last_user_msg = messages[-1]["content"]
    result = chat.send_message(last_user_msg)
    return result.text


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(force=True)
    messages = data.get("messages", [])

    if not messages:
        return jsonify({"error": "messages array is required"}), 400

    try:
        if PROVIDER == "gemini":
            reply = call_gemini(messages)
        else:
            reply = call_openai(messages)
        return jsonify({"reply": reply})
    except Exception as exc:  # noqa: BLE001 - surface the error to the client
        return jsonify({"error": str(exc)}), 500


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "provider": PROVIDER})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
