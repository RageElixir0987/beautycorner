import mongoose from "mongoose";
import { Deal } from "../models/dealModel.js";
import cloudinary from "../utils/cloudinary.js";
import getDataUri from "../utils/dataUri.js";

const toOptionalNumber = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toOptionalObjectId = (value) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  return mongoose.Types.ObjectId.isValid(trimmed) ? trimmed : null;
};

export const getDeals = async (req, res) => {
  try {
    const includeInactive = req.query.all === "true";
    const filter = includeInactive ? {} : { isActive: true };

    const deals = await Deal.find(filter)
      .sort({ createdAt: -1 })
      .populate("productId", "productName productPrice discountedPrice productImg");

    return res.status(200).json({
      success: true,
      deals,
    });
  } catch (error) {
    console.error("Get deals error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const createDeal = async (req, res) => {
  try {
    const {
      title,
      description = "",
      badgeText = "HOT DEAL",
      discountPercent = "",
      dealPrice = "",
      productId = "",
      isActive = "true",
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: "Deal title is required",
      });
    }

    let bannerImg = { url: "", public_id: "" };
    if (req.file) {
      const fileUri = getDataUri(req.file);
      const source = typeof fileUri === "string" ? fileUri : fileUri?.content;
      if (source) {
        const uploadResult = await cloudinary.uploader.upload(source, {
          folder: "deals",
        });
        bannerImg = {
          url: uploadResult.secure_url || "",
          public_id: uploadResult.public_id || "",
        };
      }
    }

    const deal = await Deal.create({
      createdBy: req.id || req.user?._id || null,
      title: String(title).trim(),
      description: String(description || "").trim(),
      badgeText: String(badgeText || "HOT DEAL").trim() || "HOT DEAL",
      discountPercent: toOptionalNumber(discountPercent),
      dealPrice: toOptionalNumber(dealPrice),
      productId: toOptionalObjectId(productId),
      bannerImg,
      isActive: isActive === true || isActive === "true",
    });

    const populated = await Deal.findById(deal._id).populate(
      "productId",
      "productName productPrice discountedPrice productImg"
    );

    return res.status(201).json({
      success: true,
      message: "Deal created successfully",
      deal: populated,
    });
  } catch (error) {
    console.error("Create deal error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const toggleDealStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const deal = await Deal.findById(id);

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found",
      });
    }

    deal.isActive = !deal.isActive;
    await deal.save();

    const populated = await Deal.findById(deal._id).populate(
      "productId",
      "productName productPrice discountedPrice productImg"
    );

    return res.status(200).json({
      success: true,
      message: `Deal ${deal.isActive ? "activated" : "paused"}`,
      deal: populated,
    });
  } catch (error) {
    console.error("Toggle deal error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const deal = await Deal.findById(id);

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found",
      });
    }

    if (deal.bannerImg?.public_id) {
      await cloudinary.uploader.destroy(deal.bannerImg.public_id).catch(() => {});
    }

    await Deal.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Deal deleted successfully",
    });
  } catch (error) {
    console.error("Delete deal error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};