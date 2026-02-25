from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
from pymongo import MongoClient, errors as mongo_errors
from datetime import datetime, timezone
from dotenv import load_dotenv
import os
import sys

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

app = Flask(__name__)
CORS(app)

# --- Groq client ---
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    print("ERROR: GROQ_API_KEY is not set.", file=sys.stderr)
    sys.exit(1)
groq_client = Groq(api_key=GROQ_API_KEY)

# --- MongoDB connection ---
chats = None
try:
    MONGODB_URI = os.getenv("MONGODB_URI")
    if not MONGODB_URI:
        raise ValueError("MONGODB_URI is not set")
    mongo = MongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=5000,
        connectTimeoutMS=5000,
        socketTimeoutMS=10000
    )
    mongo.admin.command("ping")  # verify connection
    db = mongo["chatbot"]
    chats = db["conversations"]
    chats.create_index("session_id")
    chats.create_index("timestamp")
    print("MongoDB connected successfully.")
except Exception as e:
    print(f"WARNING: MongoDB connection failed: {e}. Chat history will not be saved.")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json(force=True)
        if not data or "message" not in data:
            return jsonify({"error": "Message is required"}), 400

        user_message = data["message"].strip()
        if not user_message:
            return jsonify({"error": "Message cannot be empty"}), 400

        session_id = data.get("session_id", "default")

        # Build conversation history for context
        history = data.get("history", [])
        messages = [{"role": "system", "content": "You are a helpful AI assistant. Be concise and clear."}]
        for h in history[-10:]:  # last 10 exchanges for context
            messages.append({"role": "user", "content": h["user"]})
            messages.append({"role": "assistant", "content": h["bot"]})
        messages.append({"role": "user", "content": user_message})

        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.7
        )

        reply = response.choices[0].message.content.strip()

        # Save to MongoDB if connected
        if chats is not None:
            try:
                chats.insert_one({
                    "session_id": session_id,
                    "user": user_message,
                    "bot": reply,
                    "timestamp": datetime.now(timezone.utc)
                })
            except mongo_errors.PyMongoError as db_err:
                print(f"DB write error (non-fatal): {db_err}")

        return jsonify({"reply": reply})

    except Exception as e:
        print(f"Chat error: {e}")
        return jsonify({"error": "Something went wrong. Please try again."}), 500


@app.route("/health", methods=["GET"])
def health():
    db_status = "connected" if chats is not None else "disconnected"
    return jsonify({"status": "ok", "database": db_status})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
