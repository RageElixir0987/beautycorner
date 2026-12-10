import mongoose from "mongoose";

const dealSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    badgeText: {
      type: String,
      default: "HOT DEAL",
      trim: true,
    },
    discountPercent: {
      type: Number,
      default: null,
    },
    dealPrice: {
      type: Number,
      default: null,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    bannerImg: {
      url: { type: String, default: "" },
      public_id: { type: String, default: "" },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Deal = mongoose.model("Deal", dealSchema);