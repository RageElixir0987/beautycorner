import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
    {
        color: { type: String, required: true, trim: true },
        size: { type: String, required: true, trim: true },
        price: { type: Number, default: null },
        discountedPrice: { type: Number, default: null },
        stock: { type: Number, default: 0 },
    },
    { _id: true }
);

const productSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        productName: { type: String, required: true },
        productDescription: { type: String, required: true },

        productImg: [
            {
                url: { type: String, required: true },
                public_id: { type: String, required: true }
            }
        ],
        productPrice: { type: Number },
        discountedPrice: { type: Number, default: null },
        variants: { type: [variantSchema], default: [] },
        category: { type: String },
        brand: { type: String },
    },
    { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);