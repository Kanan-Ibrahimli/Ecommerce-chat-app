import { useEffect, useState, useRef } from "react";
import { useChatStore } from "../stores/useChatStore";
import { useUserStore } from "../stores/useUserStore";
import { formatTime } from "../lib/formatTime";

const ChatWidget = () => {
  const { user } = useUserStore();
  const {
    connectSocket,
    openMyConversation,
    fetchMessages,
    setActiveConversation,
    sendMessage,
    messages,
    activeConversationId,
  } = useChatStore();

  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    connectSocket();
  }, [user, connectSocket]);

  useEffect(() => {
    if (!open || !user) return;

    (async () => {
      const conv = await openMyConversation();
      setActiveConversation(conv._id);
      await fetchMessages(conv._id);
    })();
  }, [open, user, openMyConversation, setActiveConversation, fetchMessages]);

  const convId = activeConversationId;
  const convMsgs = convId ? messages[convId] || [] : [];
  const isMine = (m) => (m.from?._id || m.from) === user._id;

  // 🔽 Yeni mesaj gələndə avtomatik ən aşağıya scroll et
  useEffect(() => {
    if (!open) return;
    if (!messagesEndRef.current) return;
    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [convMsgs.length, open]);

  const onSend = () => {
    if (!text.trim() || !convId) return;
    sendMessage(convId, text);
    setText("");
  };

  if (!user) return null;
  if (user.role === "admin") return null;

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 w-96 max-w-[95vw] 
                        bg-slate-900/95 border border-slate-700 
                        rounded-2xl shadow-2xl z-50 flex flex-col">
          {/* Header */}
          <div className="px-4 py-2 border-b border-slate-700 flex items-center justify-between">
            <div className="font-semibold text-slate-100 text-sm">
              Support chat
            </div>
            <span className="text-[11px] text-emerald-400">
              typically replies in a few minutes
            </span>
          </div>

          {/* Messages area */}
          <div className="px-3 py-2 h-80 overflow-y-auto space-y-2 bg-gradient-to-b from-slate-900 to-slate-950">
            {convMsgs.map((m) => {
              const mine = isMine(m);
              return (
                <div
                  key={m._id}
                  className={`flex flex-col ${
                    mine ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-snug
                      ${
                        mine
                          ? "bg-emerald-500 text-slate-900 rounded-br-sm"
                          : "bg-slate-700 text-slate-50 rounded-bl-sm"
                      }`}
                  >
                    {m.text}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 px-1">
                    {formatTime(m.createdAt)}
                  </div>
                </div>
              );
            })}
            {/* scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-2 border-t border-slate-700 bg-slate-900 flex gap-2">
            <input
              className="flex-1 rounded-full px-3 py-2 text-sm text-slate-100 
                         bg-slate-800 border border-slate-700 outline-none
                         focus:border-emerald-400"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSend()}
              placeholder="Type a message..."
            />
            <button
              onClick={onSend}
              className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 
                         text-slate-900 font-medium text-sm"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        className="fixed bottom-4 right-4 w-12 h-12 rounded-full 
                   bg-emerald-500 hover:bg-emerald-400 
                   text-slate-900 font-bold text-xl shadow-xl z-50
                   flex items-center justify-center"
        onClick={() => setOpen((s) => !s)}
      >
        {open ? "✕" : "💬"}
      </button>
    </>
  );
};

export default ChatWidget;
