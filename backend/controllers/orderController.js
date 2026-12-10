import crypto from "crypto";
import { Cart } from "../models/cartModel.js";
import { Order } from "../models/orderModel.js";
import { Product } from "../models/productModel.js";

const STANDARD_SHIPPING_RATE = 130;
const SUPPORTED_METHODS = ["COD", "EASYPAISA", "JAZZCASH"];

const parsePositiveNumber = (val) => {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

const emitNewOrderNotification = (req, order) => {
  const io = req.app.get("io");
  console.log("[OrderController] Emitting new-order. io exists:", Boolean(io));
  if (!io) return;

  const payload = {
    orderId: order._id,
    amount: order.amount,
    shipping: order.shipping,
    paymentMethod: order.paymentMethod,
    status: order.status,
    customerName:
      order.shippingAddress?.fullName ||
      order.shippingAddress?.name ||
      `${req.user?.firstName || ""} ${req.user?.lastName || ""}`.trim() ||
      "Customer",
    createdAt: order.createdAt,
  };

  io.to("admin-room").emit("new-order", payload);
  console.log("[OrderController] Emitted payload to admin-room:", payload);
};

const resolveItemPricingAndVariant = (dbProduct, item) => {
  const variants = Array.isArray(dbProduct?.variants) ? dbProduct.variants : [];

  const matchedVariant = variants.find((v) => {
    if (item?.variantId && v?._id) {
      return v._id.toString() === item.variantId.toString();
    }
    const vColor = v?.color || null;
    const vSize = v?.size || null;
    const iColor = item?.color || null;
    const iSize = item?.size || null;
    if (!iColor && !iSize) return false;
    return vColor === iColor && vSize === iSize;
  });

  const regularPrice =
    parsePositiveNumber(matchedVariant?.price) ??
    parsePositiveNumber(dbProduct?.productPrice) ??
    parsePositiveNumber(item?.price) ??
    0;

  const rawDiscount =
    parsePositiveNumber(matchedVariant?.discountedPrice) ??
    parsePositiveNumber(dbProduct?.discountedPrice) ??
    parsePositiveNumber(dbProduct?.discountPrice) ??
    parsePositiveNumber(item?.discountedPrice) ??
    parsePositiveNumber(item?.discountPrice);

  const hasDiscount =
    rawDiscount !== null && rawDiscount > 0 && rawDiscount < regularPrice;

  const discountedPrice = hasDiscount ? rawDiscount : null;
  const unitPrice = hasDiscount ? rawDiscount : regularPrice;

  return {
    variantId: matchedVariant?._id || item?.variantId || null,
    color: matchedVariant?.color || item?.color || null,
    size: matchedVariant?.size || item?.size || null,
    price: regularPrice,
    discountedPrice,
    unitPrice,
  };
};

const buildValidatedOrderPayload = async ({ userId, products, shippingAddress, paymentMethod }) => {
  if (!Array.isArray(products) || products.length === 0) {
    return { error: { status: 400, message: "No products in order" } };
  }

  let subtotal = 0;
  const normalizedProducts = [];

  for (const item of products) {
    const qty = Math.max(1, Number(item.quantity ?? 1));
    const dbProduct = await Product.findById(item.productId).select(
      "productPrice discountedPrice discountPrice variants"
    );

    if (!dbProduct) {
      return {
        error: { status: 404, message: `Product not found: ${item.productId}` },
      };
    }

    const resolved = resolveItemPricingAndVariant(dbProduct, item);
    subtotal += resolved.unitPrice * qty;

    normalizedProducts.push({
      productId: item.productId,
      variantId: resolved.variantId,
      color: resolved.color,
      size: resolved.size,
      quantity: qty,
      price: resolved.price,
      discountedPrice: resolved.discountedPrice,
    });
  }

  const shipping = subtotal > 1500 ? 0 : STANDARD_SHIPPING_RATE;
  const totalAmount = subtotal + shipping;

  return {
    orderDoc: {
      user: userId,
      products: normalizedProducts,
      shipping,
      amount: totalAmount,
      shippingAddress,
      paymentMethod,
      status: paymentMethod === "COD" ? "Pending" : "Pending Payment",
    },
  };
};

export const createCodOrder = async (req, res) => {
  try {
    const { products, shippingAddress } = req.body;
    const userId = req.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }

    const { error, orderDoc } = await buildValidatedOrderPayload({
      userId,
      products,
      shippingAddress,
      paymentMethod: "COD",
    });

    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const newOrder = new Order(orderDoc);
    await newOrder.save();
    emitNewOrderNotification(req, newOrder);

    await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: [], totalPrice: 0 } }
    );

    return res.status(201).json({
      success: true,
      message: "Cash on Delivery order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Error placing COD order:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const initiateWalletOrder = async (req, res) => {
  try {
    const { products, shippingAddress, paymentMethod } = req.body;
    const userId = req.id || req.user?._id;
    const normalizedMethod = String(paymentMethod || "").toUpperCase();

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }

    if (!["EASYPAISA", "JAZZCASH"].includes(normalizedMethod)) {
      return res.status(400).json({
        success: false,
        message: "Payment method must be EASYPAISA or JAZZCASH",
      });
    }

    const { error, orderDoc } = await buildValidatedOrderPayload({
      userId,
      products,
      shippingAddress,
      paymentMethod: normalizedMethod,
    });

    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const newOrder = new Order(orderDoc);
    await newOrder.save();
    emitNewOrderNotification(req, newOrder);

    return res.status(201).json({
      success: true,
      message: `${normalizedMethod} order created. Complete payment to confirm.`,
      order: newOrder,
      checkoutUrl: null,
    });
  } catch (error) {
    console.error("Error initiating wallet order:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleWalletWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-webhook-signature"];
    const secret = process.env.WALLET_WEBHOOK_SECRET;

    if (!secret || !signature) {
      return res.status(401).json({ success: false, message: "Missing signature" });
    }

    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body || {}));
    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (signature !== expected) {
      return res.status(401).json({ success: false, message: "Invalid signature" });
    }

    const payload = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString())
      : req.body;
    const { orderId, status } = payload || {};

    if (orderId && status === "PAID") {
      const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        { status: "Confirmed" },
        { new: true }
      );

      if (updatedOrder?.user) {
        await Cart.findOneAndUpdate(
          { userId: updatedOrder.user },
          { $set: { items: [], totalPrice: 0 } }
        );
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Wallet webhook error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyOrder = async (req, res) => {
  try {
    const userId = req.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "products.productId",
        select: "productName productPrice discountedPrice discountPrice productImg variants",
      })
      .populate("user", "firstName lastName email");

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "products.productId",
        select: "productName productPrice discountedPrice discountPrice productImg variants",
      })
      .populate("user", "firstName lastName email");

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Error fetching user order:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name firstName lastName email")
      .populate("products.productId", "productName productPrice discountedPrice discountPrice variants");

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch all orders",
      error: error.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const rawStatus = typeof req.body?.status === "string" ? req.body.status.trim() : "";

    if (!rawStatus) {
      return res.status(400).json({
        success: false,
        message: "Order status cannot be empty",
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status: rawStatus },
      { new: true }
    )
      .populate("user", "name firstName lastName email")
      .populate("products.productId", "productName productPrice discountedPrice discountPrice variants");

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${rawStatus}`,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { SUPPORTED_METHODS };