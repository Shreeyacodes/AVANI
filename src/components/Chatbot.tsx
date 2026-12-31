import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I can help with weather and crop insights. Ask me anything." },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-10) }) });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply || "" }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: "assistant", content: e?.message || "Sorry, I couldn’t respond." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        aria-label="Chatbot"
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 rounded-full shadow-lg bg-primary text-primary-foreground p-4 hover:opacity-95"
      >
        <MessageCircle className="h-5 w-5" />
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-80 sm:w-96 rounded-lg border bg-card shadow-xl flex flex-col">
          <div className="flex items-center justify-between p-3 border-b">
            <div className="font-semibold">Avani Assistant</div>
            <button className="text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}><X className="h-4 w-4" /></button>
          </div>
          <div className="p-3 space-y-2 h-80 overflow-auto">
            {messages.map((m, i) => (
              <div key={i} className={`text-sm ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block px-3 py-2 rounded-lg ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{m.content}</div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="p-3 border-t flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
              className="flex-1 text-sm px-3 py-2 rounded border bg-background"
              placeholder="Type your question..."
            />
            <button onClick={send} disabled={busy} className="inline-flex items-center gap-1 px-3 py-2 rounded bg-primary text-primary-foreground hover:opacity-95 disabled:opacity-60">
              <Send className="h-4 w-4" />
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;


