import express from "express";
import { protectRoute, adminRoute } from "../middleware/auth.middleware.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

const router = express.Router();

// USER -> open/get his conversation with admin
router.post("/open", protectRoute, async (req, res) => {
  const admin = await User.findOne({ role: "admin" })
    .sort({ createdAt: 1 })
    .select("_id name email");
  if (!admin) return res.status(500).json({ message: "Admin not found" });

  let conv = await Conversation.findOne({
    user: req.user._id,
    admin: admin._id,
  });
  const isNew = !conv;
  if (!conv) {
    conv = await Conversation.create({
      user: req.user._id,
      admin: admin._id,
      lastMessageAt: new Date(),
    });
  }

  if (isNew) {
    const greetingText =
      "Hi! Thanks for contacting support. We will contact you as soon as possible.";

    const greetingMsg = await Message.create({
      conversation: conv._id,
      from: admin._id,
      to: req.user._id,
      text: greetingText,
    });

    conv.lastMessageAt = greetingMsg.createdAt;
    await conv.save();
  }

  res.json(conv);
});

// USER -> messages
router.get("/messages/:conversationId", protectRoute, async (req, res) => {
  const msgs = await Message.find({ conversation: req.params.conversationId })
    .sort({ createdAt: 1 })
    .populate("from", "name role");

  res.json(msgs);
});

// ADMIN -> all conversations (inbox)
router.get("/conversations", protectRoute, adminRoute, async (req, res) => {
  const convs = await Conversation.find({ admin: req.user._id })
    .populate("user", "name email")
    .sort({ lastMessageAt: -1 });

  res.json(convs.filter(c => c.user)); 
});

router.post("/read/:conversationId", protectRoute, adminRoute, async (req, res) => {
  const convId = req.params.conversationId;

  await Conversation.findByIdAndUpdate(convId, { adminUnread: 0 });

  res.json({ ok: true });
});

export default router;
