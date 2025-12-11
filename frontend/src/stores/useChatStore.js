import { create } from "zustand";
import axios from "../lib/axios";
import { socket } from "../lib/socket";

let socketInitialized = false;
export const useChatStore = create((set) => ({
  conversations: [],
  messages: {},
  activeConversationId: null,
  connected: false,
  meId: null,

  setMe: (userId) => set({ meId: userId }),

  connectSocket: () => {
    if (!socketInitialized) {
      socketInitialized = true;

      socket.on("connect", () => set({ connected: true }));
      socket.on("disconnect", () => set({ connected: false }));

      socket.on("message:new", (msg) => {
        const convId = msg.conversation;

        set((state) => {
          const isActive = state.activeConversationId === convId;

          const nextMessages = {
            ...state.messages,
            [convId]: [...(state.messages[convId] || []), msg],
          };

          const nextConvs = state.conversations.map((c) => {
            if (c._id !== convId) return c;

            const shouldIncreaseUnread = !isActive && msg.to === state.meId;

            return {
              ...c,
              adminUnread: shouldIncreaseUnread
                ? (c.adminUnread || 0) + 1
                : c.adminUnread || 0,
              lastMessageAt: msg.createdAt,
              lastMessageText: msg.text,
            };
          });

          return {
            messages: nextMessages,
            conversations: nextConvs,
          };
        });
      });
    }

    if (!socket.connected) {
      socket.connect();
    }
  },

  openMyConversation: async () => {
    const { data } = await axios.post("/chat/open");
    return data;
  },

  markConversationRead: async (convId) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c._id === convId ? { ...c, adminUnread: 0 } : c
      ),
    }));

    await axios.post(`/chat/read/${convId}`);
  },

  fetchConversationsAdmin: async () => {
    const { data } = await axios.get("/chat/conversations");
    set({ conversations: data });
    return data;
  },

  fetchMessages: async (convId) => {
    const { data } = await axios.get(`/chat/messages/${convId}`);
    set((state) => ({
      messages: { ...state.messages, [convId]: data },
    }));
    return data;
  },

  setActiveConversation: (convId) => {
    set({ activeConversationId: convId });
    socket.emit("conversation:join", convId);
  },

  sendMessage: (convId, text) => {
    socket.emit("message:send", { conversationId: convId, text });
  },

  resetChat: () =>
    set({
      conversations: [],
      messages: {},
      activeConversationId: null,
    }),
}));
