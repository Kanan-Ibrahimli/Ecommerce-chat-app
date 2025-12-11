import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lastMessageAt: { type: Date },

    adminUnread: { type: Number, default: 0 },
    userUnread: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ConversationSchema.index({ user: 1, admin: 1 }, { unique: true });

export default mongoose.model("Conversation", ConversationSchema);
