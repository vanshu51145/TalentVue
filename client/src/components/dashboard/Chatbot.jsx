import { useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

import { apiFetch } from "../../utils/api";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! 👋 I'm your AI Assistant. How can I help you today?",
    },
  ]);

  const sendMessage = async () => {
    const text = message.trim();

    if (!text || isLoading) return;

    const nextMessages = [
      ...messages,
      {
        sender: "user",
        text,
      },
    ];

    setMessages(nextMessages);
    setMessage("");
    setIsLoading(true);

    const result = await apiFetch("/api/ai/chat", {
      method: "POST",
      body: {
        messages: nextMessages.map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        })),
      },
    }).catch(() => ({
      ok: false,
      data: {
        message:
          "Unable to reach the AI service. Please try again.",
      },
    }));

    setMessages((prev) => [
      ...prev,
      {
        sender: "bot",
        text: result.ok
          ? result.data?.message ||
            "AI service returned an empty response."
          : result.data?.message ||
            "AI service is unavailable right now.",
      },
    ]);

    setIsLoading(false);
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 z-50 flex h-[400px] max-h-[calc(100vh-5rem)] w-[calc(100vw-2rem)] max-w-[330px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:right-5">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-sm">
                🤖
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">AI Assistant</h3>
                <p className="text-[11px] text-slate-500">
                  Ask your doubts
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-indigo-600"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-2 overflow-y-auto bg-white p-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-5 ${
                    msg.sender === "user"
                      ? "rounded-br-sm bg-indigo-600 text-white"
                      : "rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-xl rounded-bl-sm border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 p-2.5">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              disabled={isLoading}
              placeholder="Type your doubt..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-500 disabled:opacity-60"
            />

            <button
              onClick={sendMessage}
              disabled={isLoading || !message.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Chatbot Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700"
      >
        {isOpen ? (
          <X size={22} />
        ) : (
          <MessageCircle size={22} />
        )}
      </button>
    </>
  );
}

export default Chatbot;
