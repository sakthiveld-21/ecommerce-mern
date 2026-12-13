
const Order = require("../models/order");
const Product = require("../models/product");
const User = require("../models/user");

// Create a new order
const createOrder = async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty." });
  }

  const requiredFields = [
    "fullName", "phone", "address", "city", "state", "postalCode"
  ];

  if (
    !shippingAddress ||
    requiredFields.some((field) => !shippingAddress[field])
  ) {
    return res.status(400).json({
      message: "Please provide complete shipping details."
    });
  }

  const quantities = new Map();

  for (const item of items) {
    if (
      !item.product ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
    ) {
      return res.status(400).json({
        message: "Invalid product or quantity."
      });
    }

    const id = String(item.product);
    quantities.set(id, (quantities.get(id) || 0) + Number(item.quantity));
  }

  const productIds = [...quantities.keys()];
  const products = await Product.find({ _id: { $in: productIds } });

  if (products.length !== productIds.length) {
    return res.status(400).json({
      message: "One or more products are unavailable."
    });
  }

  const orderItems = [];
  let totalAmount = 0;

  for (const product of products) {
    const quantity = quantities.get(String(product._id));

    if (product.stock < quantity) {
      return res.status(400).json({
        message: `Not enough stock for ${product.name}.`
      });
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity
    });

    totalAmount += product.price * quantity;
  }

  const updatedProducts = [];

  try {
    for (const product of products) {
      const quantity = quantities.get(String(product._id));

      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          stock: { $gte: quantity }
        },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updated) {
        throw new Error(
          `Stock changed for ${product.name}. Please try again.`
        );
      }

      updatedProducts.push({
        id: product._id,
        quantity
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentMethod: "COD"
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      order
    });
  } catch (error) {
    for (const item of updatedProducts) {
      await Product.updateOne(
        { _id: item.id },
        { $inc: { stock: item.quantity } }
      );
    }

    throw error;
  }
};

// Get logged-in customer's orders
const getMyOrders = async (req, res) => {
  const orders = await Order.find({
    user: req.user._id
  }).sort({ createdAt: -1 });

  res.json(orders);
};

// Admin: Get all orders
const getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json(orders);
};

// Admin: Get dashboard statistics
const getDashboardStats = async (req, res) => {
  const [
    totalProducts,
    totalCustomers,
    totalOrders,
    pendingOrders,
    revenueResult,
    recentOrders
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: "Processing" }),
    Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: "Cancelled" }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" }
        }
      }
    ]),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
  ]);

  res.json({
    totalProducts,
    totalCustomers,
    totalOrders,
    pendingOrders,
    totalRevenue: revenueResult[0]?.totalRevenue || 0,
    recentOrders
  });
};

// Admin: Update order status
const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;

  const allowedStatuses = [
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  if (!allowedStatuses.includes(orderStatus)) {
    return res.status(400).json({
      message: "Invalid order status."
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      message: "Order not found."
    });
  }

  if (
    order.orderStatus === "Cancelled" ||
    order.orderStatus === "Delivered"
  ) {
    return res.status(400).json({
      message: "This order can no longer be changed."
    });
  }

  if (orderStatus === "Cancelled") {
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.json({
    message: "Order status updated successfully.",
    order
  });
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getDashboardStats,
  updateOrderStatus
};
