# AI Chatbot

A production-ready chatbot built with **React** (frontend), **Flask** (backend), **Groq LLaMA** (AI), and **MongoDB** (storage).

## Features

- Real-time chat with LLaMA 3.3 70B via Groq API
- Conversation history context (last 10 exchanges)
- MongoDB storage for all conversations
- Clean dark-theme UI with typing animation, timestamps, clear chat

## Project Structure

```
chatbot/
├── backend/
│   ├── app.py            # Flask API server
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js        # React chat UI
│   │   └── App.css       # Styles
│   └── package.json
├── .env.example          # Environment variable template (copy to .env)
└── README.md
```

## Setup

### 1. Clone & configure environment

```bash
git clone <repo-url>
cd chatbot
cp .env.example .env    # Windows: copy .env.example .env
```

Edit `.env` and fill in your values:

```
GROQ_API_KEY=your_groq_api_key        # https://console.groq.com/keys  (free)
MONGODB_URI=your_mongodb_uri           # https://mongodb.com/atlas
```

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
python app.py
```

Runs on: `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

Runs on: `http://localhost:3000`

## API Endpoints

| Method | Endpoint  | Description              |
|--------|-----------|--------------------------|
| POST   | `/chat`   | Send message, get reply  |
| GET    | `/health` | Server + DB health check |

### POST `/chat` — Request Body

```json
{
  "message": "Hello!",
  "session_id": "user_session_id",
  "history": [{ "user": "Hi", "bot": "Hello!" }]
}
```

## Environment Variables

| Variable       | Description                        |
|----------------|------------------------------------|
| `GROQ_API_KEY` | Groq API key (free tier available) |
| `MONGODB_URI`  | MongoDB Atlas connection string    |

## Setup

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### Frontend
```bash
cd frontend
npm install
```

## Run

### Backend
```bash
cd backend
set OPENAI_API_KEY=your_key
set MONGODB_URI=your_uri
python app.py
```

### Frontend
```bash
cd frontend
npm start
```

## Endpoints

- POST /chat - Send message, get AI reply
- GET /health - Health check
