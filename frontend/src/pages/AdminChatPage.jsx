import { useEffect, useState } from "react";
import { useChatStore } from "../stores/useChatStore";
import { useUserStore } from "../stores/useUserStore";
import { formatTime } from "../lib/formatTime";

const AdminChatPage = () => {
  const { user } = useUserStore();
  const {
    connectSocket,
    conversations,
    fetchConversationsAdmin,
    fetchMessages,
    setActiveConversation,
    activeConversationId,
    messages,
    sendMessage,
    resetChat,
    markConversationRead,
    setMe,
  } = useChatStore();

  const [text, setText] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;

    setMe(user._id);
    resetChat();
    connectSocket();
    fetchConversationsAdmin();
  }, [user, setMe, resetChat, connectSocket, fetchConversationsAdmin]);

  const openConversation = async (convId) => {
    setActiveConversation(convId);
    await fetchMessages(convId);
    markConversationRead(convId);
  };

  const isMine = (m) => (m.from?._id || m.from) === user._id;

  const convMsgs = activeConversationId
    ? messages[activeConversationId] || []
    : [];

  const onSend = () => {
    if (!text.trim() || !activeConversationId) return;
    sendMessage(activeConversationId, text);
    setText("");
  };

  if (user?.role !== "admin") return <div className="p-6">Admin only</div>;

  const activeConv = conversations.find((c) => c._id === activeConversationId);

  return (
    <div className="p-6 text-slate-100 grid grid-cols-3 gap-4">
      {/* LEFT: conversation list */}
      <div className="col-span-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-3 h-[75vh] shadow-xl flex flex-col">
        <h2 className="font-semibold mb-3 text-slate-100 text-sm tracking-wide">
          CHATS
        </h2>

        {conversations.length === 0 && (
          <div className="text-slate-400 text-sm">No conversations yet.</div>
        )}

        <div className="space-y-2 overflow-y-auto">
          {conversations.map((c) => (
            <button
              key={c._id}
              onClick={() => openConversation(c._id)}
              className={`relative w-full text-left px-3 py-2 rounded-xl transition-colors duration-150 flex flex-col
                ${
                  activeConversationId === c._id
                    ? "bg-emerald-500/90 text-slate-900"
                    : "bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-600"
                }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium truncate">{c.user.name}</span>
                {c.adminUnread > 0 && (
                  <span
                    className="
                      ml-2
                      min-w-[16px] h-[16px] px-1
                      text-[10px] leading-[16px]
                      flex items-center justify-center
                      bg-emerald-500 text-slate-900 rounded-full
                      shadow-sm
                    "
                  >
                    {c.adminUnread}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-300 truncate">
                {c.user.email}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: messages */}
      <div className="col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col h-[75vh] shadow-xl">
        {/* Header with separator */}
        <div className="pb-3 mb-3 border-b border-slate-700 flex items-center justify-between">
          {activeConv ? (
            <div>
              <div className="font-semibold text-sm">
                Chat with {activeConv.user.name}
              </div>
              <div className="text-xs text-slate-400">
                Support · Admin view
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-400">Select a user</div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-2 mb-3 px-1">
          {convMsgs.map((m) => {
            const mine = isMine(m);
            return (
              <div
                key={m._id}
                className={`flex mb-1 ${
                  mine ? "justify-end" : "justify-start"
                }`}
              >
                <div className="max-w-[70%]">
                  <div
                    className={`px-3 py-2 rounded-2xl text-sm shadow-md break-words ${
                      mine
                        ? "bg-emerald-500 text-slate-900 rounded-br-sm"
                        : "bg-slate-800 text-slate-100 rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  <div
                    className={`text-[10px] mt-1 text-slate-400 ${
                      mine ? "text-right" : "text-left"
                    }`}
                  >
                    {formatTime(m.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}

          {convMsgs.length === 0 && activeConv && (
            <div className="text-xs text-slate-500 text-center mt-4">
              No messages yet. Start the conversation!
            </div>
          )}
        </div>

        {/* Input */}
        {activeConversationId && (
          <div className="mt-auto pt-2 flex gap-2">
            <input
              className="flex-1 rounded-xl px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/70 focus:border-emerald-400 placeholder:text-slate-500"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSend()}
              placeholder="Type a message..."
            />
            <button
              onClick={onSend}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-medium transition-colors shadow-md"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatPage;
