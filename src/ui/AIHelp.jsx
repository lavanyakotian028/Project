// src/components/AIHelp.jsx
import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../auth/AuthContext.jsx"; // keep if you have AuthContext; remove or adapt if not

export default function AIHelp() {
  // If your project sometimes doesn't export useAuth, replace the above import with
  // a simple stub: const useAuth = () => ({ user: null });

  const { user } = useAuth(); // expects object with at least .email, can be null
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [report, setReport] = useState(null);
  const chatRef = useRef(null);

  // Improved AI responses
  const aiResponses = {
    default: "I am your AI First-Aid Assistant. Tell me what you see (example: bleeding, burn, unconscious).",
    bleeding:
      "🔴 Bleeding — Immediate steps:\n\n1) Apply firm, direct pressure to the wound with a clean cloth.\n2) Elevate the injured area if possible.\n3) Do NOT remove deeply embedded objects — stabilize them instead.\n4) If heavy bleeding continues for 10 minutes or mental state worsens, call emergency services.",
    unconscious:
      "⚠️ Unconscious — Check responsiveness:\n\n1) Gently shake and call the person. If no response, check breathing.\n2) If not breathing normally, start CPR (30 compressions : 2 breaths) and call emergency services.\n3) If breathing, place in the recovery position and monitor until help arrives.",
    fracture:
      "🦴 Suspected fracture — Care steps:\n\n1) Do NOT move or try to force alignment.\n2) Immobilize with a splint (cardboard/rolled towel) supporting above and below the joint.\n3) Apply ice wrapped in cloth to reduce swelling.\n4) Seek professional medical evaluation.",
    burn:
      "🔥 Burn — Immediate care:\n\n1) Cool the area under running tap water for 20 minutes.\n2) Do NOT apply ice, butter, oil, or toothpaste.\n3) Cover with a clean, non-stick cloth. For large or deep burns, seek urgent care.",
    heartattack:
      "❤️ Possible heart attack — Act quickly:\n\n1) Help them sit and stay calm; loosen tight clothing.\n2) If available and not allergic, give chewable aspirin (325 mg) unless contraindicated.\n3) Call emergency services immediately. Be ready to start CPR if they collapse.",
    choking:
      "🫁 Choking — Rescue steps:\n\n1) If they can cough or speak, encourage coughing.\n2) If they cannot breathe or speak, perform the Heimlich maneuver (abdominal thrusts).\n3) If they become unconscious, call emergency services and start CPR.",
    faint:
      "⚠️ Fainting/Lightheaded — Steps:\n\n1) Lay the person down and raise their legs to improve blood flow.\n2) Loosen tight clothing and check for breathing.\n3) If they don't regain consciousness quickly, call emergency services.",
  };

  // Keyword detection mapping
  const detectResponseKey = (text) => {
    if (!text) return "default";
    if (text.includes("bleed") || text.includes("blood") || text.includes("bleeding"))
      return "bleeding";
    if (text.includes("unconscious") || text.includes("uncons"))
      return "unconscious";
    if (text.includes("fracture") || text.includes("broken") || text.includes("fractured"))
      return "fracture";
    if (text.includes("burn") || text.includes("scald"))
      return "burn";
    if (text.includes("heart") || text.includes("chest pain") || text.includes("heart attack"))
      return "heartattack";
    if (text.includes("choke") || text.includes("choking") || text.includes("can't breathe"))
      return "choking";
    if (text.includes("faint") || text.includes("dizzy") || text.includes("lightheaded"))
      return "faint";
    return "default";
  };

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle sending a message
  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const timestamp = new Date().toLocaleString();
    const userMsg = { sender: "user", text: trimmed, time: timestamp };
    const key = detectResponseKey(trimmed);
    const botReply = aiResponses[key] || aiResponses.default;
    const botMsg = { sender: "bot", text: botReply, time: new Date().toLocaleString() };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  // Enter to send
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // End conversation and generate a report (save to local storage if logged in)
  const endConversation = () => {
    if (messages.length === 0) {
      alert("No conversation to generate report from!");
      return;
    }

    const symptoms = messages
      .filter((m) => m.sender === "user")
      .map((m) => `- ${m.text} (${m.time})`)
      .join("\n");

    const aiAdvice = messages
      .filter((m) => m.sender === "bot")
      .map((m) => `- ${m.text.replace(/\n/g, " ")} (${m.time})`)
      .join("\n\n");

    const reportText = `🩺 Patient Report Summary
----------------------------------------
Date: ${new Date().toLocaleString()}

Symptoms Noted:
${symptoms || "No symptoms reported."}

AI Suggestions:
${aiAdvice || "No AI advice provided."}
`;

    setReport(reportText);

    // Save report to localStorage under user-specific key if user is logged in
    if (user && user.email) {
      try {
        const userKey = `reports_${user.email}`;
        const existing = JSON.parse(localStorage.getItem(userKey) || "[]");
        existing.push({ date: new Date().toLocaleString(), content: reportText });
        localStorage.setItem(userKey, JSON.stringify(existing));
        alert("✅ Report saved to your account successfully!");
      } catch (err) {
        console.error("Failed to save report:", err);
        alert("⚠️ Failed to save report locally.");
      }
    } else {
      // still allow user to download without being logged in
      alert("Report generated. Log in to save it with your account, or click Download.");
    }
  };

  // Clear chat
  const clearChat = () => {
    if (window.confirm("Clear the conversation? This cannot be undone.")) {
      setMessages([]);
      setReport(null);
      setInput("");
    }
  };

  // Download generated report as a .txt file
  const downloadReport = () => {
    if (!report) {
      alert("No report to download. Generate report first.");
      return;
    }
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeEmail = user && user.email ? user.email.replace(/[^a-z0-9@._-]/gi, "_") : "guest";
    a.download = `first_aid_report_${safeEmail}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur rounded-2xl p-6 shadow-lg ring-1 ring-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-emerald-700">🤖 AI First-Aid Assistant</h2>
        <div className="flex gap-2">
          <button
            onClick={clearChat}
            className="text-sm px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200"
            title="Clear conversation"
          >
            Clear Chat
          </button>
        </div>
      </div>

      {/* Chat area */}
      <div
        ref={chatRef}
        className="h-64 overflow-y-auto bg-white border border-slate-200 rounded-xl p-3 mb-3 flex flex-col gap-2"
      >
        {messages.length === 0 ? (
          <div className="text-slate-500 text-sm">
            <strong>AI:</strong> I am your AI First-Aid Guide. Describe the patient's condition
            (e.g., bleeding, burn, unconscious).
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[82%] p-2 rounded-xl whitespace-pre-wrap text-sm ${
                m.sender === "user"
                  ? "self-end ml-auto bg-emerald-100 text-right"
                  : "self-start bg-slate-100 text-left"
              }`}
            >
              <div className="text-xs text-slate-500 mb-1">{m.time}</div>
              <div>{m.text}</div>
            </div>
          ))
        )}
      </div>

      {/* Input row */}
      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Describe symptoms... (press Enter to send, Shift+Enter for newline)"
          className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 resize-none h-12"
        />
        <div className="flex flex-col gap-2">
          <button
            onClick={sendMessage}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow"
          >
            Send
          </button>
          <button
            onClick={() => {
              setMessages((prev) => [
                ...prev,
                { sender: "bot", text: aiResponses.default, time: new Date().toLocaleString() },
              ]);
            }}
            title="Quick prompt"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-xl text-xs"
          >
            Quick Tip
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={endConversation}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white py-2 rounded-xl text-sm font-medium transition-all shadow"
        >
          📋 End & Generate Report
        </button>
        <button
          onClick={downloadReport}
          className="w-full bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 py-2 rounded-xl text-sm font-medium transition-all"
        >
          ⬇️ Download Report
        </button>
      </div>

      {/* Report preview */}
      {report && (
        <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h3 className="text-sm font-semibold mb-2">Report Preview</h3>
          <pre className="text-xs whitespace-pre-wrap">{report}</pre>
        </div>
      )}
    </div>
  );
}
