import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import http from "http";
import { Server as IOServer } from "socket.io";
import jwt from "jsonwebtoken";

import authRoutes from "./routes/auth.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import couponRoutes from "./routes/coupon.route.js";
import paymentRoutes from "./routes/payment.route.js";
import analyticsRoutes from "./routes/analytics.route.js";
import chatRoutes from "./routes/chat.route.js";
import orderRoutes from "./routes/order.route.js";

import { connectDB } from "./lib/db.js";
import User from "./models/user.model.js";
import Conversation from "./models/conversation.model.js";
import Message from "./models/message.model.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.resolve();

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/chat", chatRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
  });
}

const httpServer = http.createServer(app);
const io = new IOServer(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";
    const accessTokenCookie = cookieHeader
      .split(";")
      .map(c => c.trim())
      .find(c => c.startsWith("accessToken="));

    if (!accessTokenCookie) return next(new Error("unauthorized"));

    const token = accessTokenCookie.split("=")[1];
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded.userId).select("_id role name");
    if (!user) return next(new Error("unauthorized"));

    socket.user = { id: user._id.toString(), role: user.role, name: user.name };
    next();
  } catch (err) {
    next(new Error("unauthorized"));
  }
});

io.on("connection", (socket) => {
  const me = socket.user;

  socket.on("conversation:join", async (conversationId) => {
    socket.join(`conv:${conversationId}`);

    if (me.role === "admin") {
      await Conversation.findByIdAndUpdate(conversationId, {
        adminUnread: 0,
      });
      io.to(`conv:${conversationId}`).emit("conversation:read", {
        conversationId,
        by: "admin",
      });
    }

    if (me.role === "customer") {
      await Conversation.findByIdAndUpdate(conversationId, {
        userUnread: 0,
      });
      io.to(`conv:${conversationId}`).emit("conversation:read", {
        conversationId,
        by: "user",
      });
    }
  });

  socket.on("message:send", async ({ conversationId, text }) => {
    if (!text?.trim()) return;

    const conv = await Conversation.findById(conversationId);
    if (!conv) return;

    const isParticipant =
      conv.user.toString() === me.id || conv.admin.toString() === me.id;
    if (!isParticipant) return;

    const toUserId =
      conv.user.toString() === me.id
        ? conv.admin.toString()
        : conv.user.toString();

    const msg = await Message.create({
      conversation: conversationId,
      from: me.id,
      to: toUserId,
      text,
    });

    if (me.role === "customer") {
      conv.adminUnread = (conv.adminUnread || 0) + 1;
    } else if (me.role === "admin") {
      conv.userUnread = (conv.userUnread || 0) + 1;
    }

    conv.lastMessageAt = msg.createdAt;
    await conv.save();

    io.to(`conv:${conversationId}`).emit("message:new", msg);

    if (me.role === "customer") {
      io.to(`admin:${conv.admin.toString()}`).emit("conversation:unread", {
        conversationId,
        adminUnread: conv.adminUnread,
        lastMessageAt: conv.lastMessageAt,
      });
    }
  });

  if (me.role === "admin") {
    socket.join(`admin:${me.id}`);
  }
});

httpServer.listen(PORT, () => {
  console.log("Server is running on http://localhost:" + PORT);
  connectDB();
});
