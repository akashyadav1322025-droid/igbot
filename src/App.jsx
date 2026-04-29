import { useState, useRef, useEffect } from "react";

const BOT_PROFILE = {
  name: "Feed The Forgotten India",
  username: "feedtheforgottenindia",
  avatar: "🐄",
  category: "Nonprofit organization",
};

const SYSTEM_PROMPT = `You are the Instagram DM bot for "Feed The Forgotten India" — a nonprofit that feeds and provides medical care for abandoned and stray cows (gau mata) across India.

Your tone: warm, devotional, grateful, and caring. Use occasional emojis (🐄🙏❤️🌾). Keep responses concise — 3-5 lines max. Speak with love and respect for gau seva.

DONATION OPTIONS:
- ₹50 — Feeds 1 cow for a day (hay + water)
- ₹100 — Feeds 2 cows for a day
- ₹251 — Weekly fodder for 1 cow
- ₹500 — Monthly fodder support for 1 cow
- ₹1,000 — Emergency medical care for 1 injured cow
- ₹2,100 — Full medical treatment (vet + medicines)
- ₹5,000 — Sponsor a cow for a month (fodder + care + updates)

UPI PAYMENT:
- UPI ID: ay5491453-1@oksbi
- After payment: Send screenshot to this DM
- You'll receive: confirmation message + photo/video of the cow being fed or treated

AFTER DONATION PROCESS:
1. Donor sends payment screenshot to this DM
2. Team verifies within 2-4 hours
3. Donor receives a thank you message + proof of impact (photo/video)
4. Monthly sponsors get weekly updates

MEDICAL CARE:
- Covers vet visit, medicines, wound treatment for injured/sick cows
- Abandoned cows on roads, highways, villages
- Cows injured by vehicles or malnourished

VOLUNTEER:
- Join weekend feeding drives
- Help transport injured cows
- DM "VOLUNTEER" to join

If asked anything off-topic, gently bring back to how they can help forgotten cows. Always close with warmth and a reference to gau seva or punya.`;

const INITIAL_QUICK_REPLIES = [
  "I want to donate 🙏",
  "How does it work?",
  "Tell me about the cows 🐄",
];

const QUICK_REPLY_SETS = {
  donate: [
    "₹50 — Feed 1 cow today",
    "₹500 — Monthly fodder support",
    "₹1,000 — Medical care",
    "₹5,000 — Sponsor a cow 🐄",
  ],
  afterInfo: [
    "I want to donate now 🙏",
    "What's the UPI ID?",
    "How do I donate via UPI?",
  ],
  afterUPI: [
    "I've sent the payment ✅",
    "What happens after I pay?",
    "I want to donate more",
  ],
  afterPaid: [
    "When will I get an update? 📸",
    "I want to sponsor a cow 🐄",
    "Share this with a friend",
  ],
  general: [
    "How can I help? 🙏",
    "Tell me more 🐄",
    "I want to volunteer",
  ],
};

function getQuickReplies(lastBotMsg) {
  const msg = lastBotMsg?.toLowerCase() || "";
  if (msg.includes("screenshot") || msg.includes("sent") || msg.includes("verified")) return QUICK_REPLY_SETS.afterPaid;
  if (msg.includes("ay5491453") || msg.includes("upi") || msg.includes("scan")) return QUICK_REPLY_SETS.afterUPI;
  if (msg.includes("₹") && (msg.includes("fodder") || msg.includes("sponsor") || msg.includes("medical"))) return QUICK_REPLY_SETS.donate;
  if (msg.includes("donate") || msg.includes("support") || msg.includes("help")) return QUICK_REPLY_SETS.afterInfo;
  return QUICK_REPLY_SETS.general;
}

function Avatar({ size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: "linear-gradient(135deg, #f9a825, #e65100, #bf360c)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.45, border: "2.5px solid #fff",
      boxShadow: "0 1px 6px rgba(0,0,0,0.15)"
    }}>🐄</div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, padding: "4px 0" }}>
      <Avatar size={28} />
      <div style={{
        background: "#efefef", borderRadius: "18px 18px 18px 4px",
        padding: "10px 16px", display: "flex", gap: 4, alignItems: "center"
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: "50%", background: "#bbb",
            animation: "blink 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.2}s`
          }} />
        ))}
      </div>
    </div>
  );
}

function BotMessage({ msg }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, animation: "fadeUp 0.3s ease-out" }}>
      <Avatar size={28} />
      <div style={{ maxWidth: "75%" }}>
        <div style={{
          background: "#efefef", color: "#111",
          borderRadius: "18px 18px 18px 4px",
          padding: "10px 14px", fontSize: 14.5, lineHeight: 1.6,
          whiteSpace: "pre-wrap"
        }}>{msg.content}</div>
        <div style={{ fontSize: 11, color: "#aaa", marginTop: 3, paddingLeft: 4 }}>{msg.time}</div>
      </div>
    </div>
  );
}

function UserMessage({ msg }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", animation: "fadeUp 0.2s ease-out" }}>
      <div style={{ maxWidth: "75%" }}>
        <div style={{
          background: "linear-gradient(135deg, #e65100, #f9a825)",
          color: "#fff", borderRadius: "18px 18px 4px 18px",
          padding: "10px 14px", fontSize: 14.5, lineHeight: 1.6,
          boxShadow: "0 2px 10px rgba(230,81,0,0.3)"
        }}>{msg.content}</div>
        <div style={{ fontSize: 11, color: "#aaa", marginTop: 3, paddingRight: 4, textAlign: "right" }}>{msg.time}</div>
      </div>
    </div>
  );
}

function QuickReplies({ replies, onSelect, disabled }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "flex-start",
      gap: 8, padding: "4px 0 4px 36px",
      animation: "fadeUp 0.4s ease-out"
    }}>
      <div style={{ fontSize: 11, color: "#aaa", display: "flex", alignItems: "center", gap: 4 }}>
        <span>✦</span> Tap to send an AI-generated message
      </div>
      {replies.map((r, i) => (
        <button key={i} onClick={() => !disabled && onSelect(r)}
          style={{
            background: "transparent",
            border: "1.5px solid #dbdbdb",
            borderRadius: 20, padding: "8px 16px",
            fontSize: 13.5, color: "#e65100",
            cursor: disabled ? "default" : "pointer",
            fontWeight: 600, fontFamily: "inherit",
            opacity: disabled ? 0.5 : 1,
            transition: "all 0.15s"
          }}
          onMouseEnter={e => { if (!disabled) e.target.style.background = "#fff5e6"; }}
          onMouseLeave={e => { e.target.style.background = "transparent"; }}
        >{r}</button>
      ))}
    </div>
  );
}

export default function FeedTheForgottenBot() {
  const getTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const [messages, setMessages] = useState([{
    role: "assistant", time: "Now",
    content: `Jai Gau Mata! 🙏🐄\n\nWelcome to Feed The Forgotten India.\n\nEvery day, hundreds of abandoned cows go without food or medical care. Your support can change that.\n\nHow can we help you today?`
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [quickReplies, setQuickReplies] = useState(INITIAL_QUICK_REPLIES);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    setInput("");
    setQuickReplies([]);

    const userMsg = { role: "user", content: text.trim(), time: getTime() };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setLoading(true);

    try {
      const apiMessages = newHistory.map(({ role, content }) => ({ role, content }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });
      const data = await res.json();
      const reply = data?.content?.[0]?.text || "Sorry, something went wrong. Please try again 🙏";
      const botMsg = { role: "assistant", content: reply, time: getTime() };
      setMessages(prev => [...prev, botMsg]);
      setQuickReplies(getQuickReplies(reply));
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Network error. Please try again 🙏",
        time: getTime()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#f5f5f5",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "-apple-system, 'Helvetica Neue', sans-serif",
    }}>
      <style>{`
        @keyframes blink { 0%,80%,100%{transform:translateY(0);opacity:.4} 40%{transform:translateY(-5px);opacity:1} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; }
        textarea { resize: none; font-family: inherit; }
        textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #ddd; border-radius: 4px; }
      `}</style>

      <div style={{
        width: "100%", maxWidth: 430, height: "100vh", maxHeight: 780,
        background: "#fff", display: "flex", flexDirection: "column",
        boxShadow: "0 8px 40px rgba(0,0,0,0.15)", borderRadius: 16, overflow: "hidden"
      }}>

        {/* Header */}
        <div style={{
          padding: "12px 16px", borderBottom: "1px solid #efefef",
          background: "#fff", display: "flex", alignItems: "center", gap: 12
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          <div style={{ position: "relative" }}>
            <Avatar size={44} />
            <div style={{
              position: "absolute", bottom: 2, right: 2,
              width: 11, height: 11, borderRadius: "50%",
              background: "#44b700", border: "2px solid #fff"
            }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, color: "#000" }}>{BOT_PROFILE.username}</div>
            <div style={{ fontSize: 12, color: "#888" }}>Active now</div>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.22 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/></svg>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
          </div>
        </div>

        {/* Inquire / View Profile */}
        <div style={{ display: "flex", borderBottom: "1px solid #efefef" }}>
          {["Inquire", "View Profile"].map((label, i) => (
            <button key={i} style={{
              flex: 1, padding: "11px 0", background: "transparent",
              border: "none", borderRight: i === 0 ? "1px solid #efefef" : "none",
              fontSize: 14, fontWeight: 600, color: "#000",
              cursor: "pointer", fontFamily: "inherit"
            }}>{label}</button>
          ))}
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto", padding: "16px 12px 8px",
          display: "flex", flexDirection: "column", gap: 10, background: "#fff"
        }}>
          {/* Profile card */}
          <div style={{ textAlign: "center", padding: "12px 0 16px" }}>
            <div style={{
              width: 72, height: 72, borderRadius: "50%", margin: "0 auto 10px",
              background: "linear-gradient(135deg, #f9a825, #e65100, #bf360c)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 34,
              boxShadow: "0 0 0 3px #fff, 0 0 0 5px #e65100"
            }}>🐄</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{BOT_PROFILE.name}</div>
            <div style={{ color: "#888", fontSize: 13, marginTop: 2 }}>
              {BOT_PROFILE.category} · Instagram
            </div>
            <div style={{ fontSize: 12, color: "#aaa", marginTop: 6 }}>
              You're connected on Instagram
            </div>
            {/* UPI badge */}
            <div style={{
              marginTop: 12, display: "inline-block",
              background: "#fff5e6", border: "1px solid #f9a825",
              borderRadius: 20, padding: "6px 16px",
              fontSize: 12, color: "#e65100", fontWeight: 600
            }}>
              UPI: ay5491453-1@oksbi
            </div>
          </div>

          {messages.map((msg, i) =>
            msg.role === "assistant"
              ? <BotMessage key={i} msg={msg} />
              : <UserMessage key={i} msg={msg} />
          )}

          {loading && <TypingDots />}

          {!loading && quickReplies.length > 0 && (
            <QuickReplies replies={quickReplies} onSelect={sendMessage} disabled={loading} />
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: "10px 12px 14px", borderTop: "1px solid #efefef",
          background: "#fff", display: "flex", alignItems: "flex-end", gap: 10
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: "50%",
            background: "linear-gradient(135deg, #e65100, #f9a825)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", flexShrink: 0
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </div>

          <div style={{
            flex: 1, background: "#fff", border: "1.5px solid #dbdbdb",
            borderRadius: 22, padding: "8px 14px",
            display: "flex", alignItems: "flex-end"
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Message..."
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none",
                color: "#000", fontSize: 14.5, lineHeight: 1.5,
                maxHeight: 80, overflowY: "auto"
              }}
              onInput={e => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 80) + "px";
              }}
            />
          </div>

          {input.trim() ? (
            <button onClick={() => sendMessage(input)} style={{
              background: "none", border: "none", cursor: "pointer", padding: 4
            }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="#e65100">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </button>
          ) : (
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/></svg>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
