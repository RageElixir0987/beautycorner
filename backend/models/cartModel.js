import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
        unique: true
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            variantId: {
                type: mongoose.Schema.Types.ObjectId,
                default: null
            },
            color: {
                type: String,
                default: null
            },
            size: {
                type: String,
                default: null
            },
            quantity: {
                type: Number,
                required: true,
                default: 1
            },
            price: {
                type: Number,
                required: true
            },
            discountedPrice: {
                type: Number,
                default: null
            }
        }
    ],
    totalPrice: {
        type: Number,
        default: 0,
    }
}, { timestamps: true });

export const Cart = mongoose.model("Cart", cartSchema);