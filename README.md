# Nova — AI Chatbot

A full-stack AI chatbot: a **Python (Flask)** backend that talks to
**OpenAI or Gemini**, and two matching frontends — a **React** app (main)
and a **plain HTML/CSS/JS** version (reference, no build step needed).

```
ai-chatbot/
├── backend/              Flask API (calls OpenAI/Gemini)
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
├── frontend-react/       React app (Vite)
│   ├── src/App.jsx
│   ├── src/App.css
│   └── ...
└── frontend-vanilla/     Plain HTML/CSS/JS version
    ├── index.html
    ├── style.css
    └── script.js
```

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# open .env and paste your OpenAI (or Gemini) API key
```

Get an API key:
- OpenAI: https://platform.openai.com/api-keys
- Gemini (free tier available): https://aistudio.google.com/apikey

Set `LLM_PROVIDER=openai` or `LLM_PROVIDER=gemini` in `.env` depending on which you use.

Run the server:
```bash
python app.py
```
It starts on **http://localhost:5000**. Test it:
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"hi"}]}'
```

## 2. React frontend (main)

```bash
cd frontend-react
npm install
npm run dev
```
Opens on **http://localhost:5173**. Make sure the backend is running first.

## 3. Vanilla HTML/CSS/JS frontend (reference)

No install needed — just open `frontend-vanilla/index.html` directly in your
browser, or serve it:
```bash
cd frontend-vanilla
python -m http.server 8000
```
Then visit **http://localhost:8000**. This is useful if you want to see the
same chatbot built without React, or to reuse the vanilla JS logic elsewhere.

## How it works

1. User types a message in the frontend.
2. Frontend sends the full message history to `POST /api/chat` on the Flask backend.
3. Backend adds a system prompt and forwards everything to OpenAI's or Gemini's chat API.
4. The AI's reply is sent back as JSON and rendered as a new chat bubble.

## Next steps / ideas to extend it

- Add streaming responses (server-sent events) instead of waiting for the full reply.
- Persist chat history in a database (SQLite/Postgres) per user session.
- Add authentication so each user has their own conversation.
- Deploy backend (Render/Railway/Fly.io) and frontend (Vercel/Netlify).
- Swap the system prompt to give Nova a specific persona or domain (e.g. customer support bot).
