import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const SESSION_ID = `session_${Date.now()}`;

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const getHistory = () =>
    messages.reduce((acc, msg, i, arr) => {
      if (msg.role === "user" && arr[i + 1]?.role === "bot") {
        acc.push({ user: msg.content, bot: arr[i + 1].content });
      }
      return acc;
    }, []);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    setError("");

    const userMessage = { role: "user", content: input.trim(), time: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input.trim();
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(
        `${API_URL}/chat`,
        { message: currentInput, session_id: SESSION_ID, history: getHistory() },
        { timeout: 30000 }
      );
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: res.data.reply, time: new Date() },
      ]);
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to connect to server. Please try again.";
      setError(msg);
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: msg, isError: true, time: new Date() },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
    inputRef.current?.focus();
  };

  return (
    <div className="app">
      <header>
        <div className="header-left">
          <div className="status-dot" />
          <h1>AI Assistant</h1>
        </div>
        {messages.length > 0 && (
          <button className="clear-btn" onClick={clearChat} title="Clear chat">
            Clear
          </button>
        )}
      </header>

      <div className="chat-container">
        {messages.length === 0 && (
          <div className="welcome">
            <div className="welcome-icon">💬</div>
            <h2>How can I help you?</h2>
            <p>Ask me anything — I'm ready to assist.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message-wrap ${msg.role}`}>
            <div className={`message ${msg.role}${msg.isError ? " error" : ""}`}>
              <span className="msg-text">{msg.content}</span>
              <span className="msg-time">{formatTime(msg.time)}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="message-wrap bot">
            <div className="message bot">
              <span className="typing-dots">
                <span /><span /><span />
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="input-container">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send)"
          disabled={loading}
          rows={1}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} title="Send">
          ➤
        </button>
      </div>
    </div>
  );
}

export default App;
