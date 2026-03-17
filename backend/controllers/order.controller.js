import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("products.product", "name image price")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.log("Error in getMyOrders:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name image price")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.log("Error in getAllOrders:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
export const getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ user: userId })
      .populate("user", "name email")
      .populate("products.product", "name image price")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.log("Error in getOrdersByUser:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("products.product", "name image image price");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(order);
  } catch (error) {
    console.log("Error in getOrderById:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
