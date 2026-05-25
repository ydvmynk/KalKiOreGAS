/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, X, Bot, User, Sparkles, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ChatMessage } from "../types";

export const CounsellingChat: React.FC = () => {
  const { user, token } = useAuth();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hello! I am your KalKiOre AI Counselor. I have analyzed your background. How can I help you today with your exams, scholarships, or college roadmap?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !token) return;

    const userMsgText = input;
    setInput("");
    
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "user",
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // Package conversation log excluding welcome message
      const historyLog = messages
        .filter(m => m.id !== "welcome")
        .slice(-8); // send last 8 messages for context compression

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMsgText,
          history: historyLog
        })
      });

      const data = await response.json();

      setIsTyping(false);
      if (response.ok && data.reply) {
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          sender: "bot",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          sender: "bot",
          text: data.error || "Apologies, I encountered a connection issue. Please double-check your environment configurations.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        sender: "bot",
        text: "My server links timed out. Please review the backend console.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 duration-200 z-50 flex items-center justify-center cursor-pointer"
        aria-label="Toggle counseling chat"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] uppercase font-bold p-1 rounded-full animate-ping h-3 w-3"></span>
        )}
      </button>

      {/* Slide-out Sidebar Chat Box */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl z-40 flex flex-col transition-all duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Chat Header */}
        <div className="bg-slate-900 px-6 py-5 flex items-center justify-between text-white border-b border-indigo-950">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-tight font-sans">KalKiOre AI Counselor</h3>
              <div className="flex items-center space-x-1 mt-0.5">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full"></span>
                <span className="text-[10px] text-slate-400 uppercase font-mono">Expert Assistant</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 px-2 border border-slate-700 hover:border-slate-500 rounded-md text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Chat content stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "bot" && (
                <div className="mr-2 p-1 bg-indigo-100 text-indigo-600 rounded-md shrink-0 mt-0.5">
                  <Bot className="h-3.5 w-3.5" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none"
                    : "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs"
                }`}
              >
                {/* Visual markdown rendering or standard formatting */}
                <div className="space-y-1 whitespace-pre-wrap font-sans">
                  {msg.text}
                </div>
                <div
                  className={`text-[9px] mt-1 text-right ${
                    msg.sender === "user" ? "text-indigo-200" : "text-slate-400 font-mono"
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
              {msg.sender === "user" && (
                <div className="ml-2 p-1 bg-slate-900 text-slate-100 rounded-md shrink-0 mt-0.5">
                  <User className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start">
              <div className="mr-2 p-1 bg-indigo-100 text-indigo-600 rounded-md shrink-0 mt-0.5">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="bg-white border border-slate-200 rounded-xl rounded-tl-none px-4 py-3.5 shadow-xs shrink-0 flex items-center space-x-1.5">
                <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce"></span>
                <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about colleges, prep tips, syllabus..."
            className="flex-1 bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:border-indigo-500 text-slate-800"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className={`p-2 rounded-lg font-medium transition shrink-0 cursor-pointer ${
              input.trim() && !isTyping
                ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
            }`}
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-center space-x-1.5 text-[10px] text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>Real-time suggestions based on current stream profile</span>
        </div>
      </div>
    </>
  );
};
