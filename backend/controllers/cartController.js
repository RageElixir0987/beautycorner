import { Cart } from "../models/cartModel.js";
import { Product } from "../models/productModel.js";

const getEffectiveUnitPrice = (item) => {
    const regularPrice = Number(item.price || 0);
    const salePrice = Number(item.discountedPrice);
    if (
        item.discountedPrice !== undefined &&
        item.discountedPrice !== null &&
        !Number.isNaN(salePrice) &&
        salePrice > 0 &&
        salePrice < regularPrice
    ) {
        return salePrice;
    }
    return regularPrice;
};

const recalculateTotal = (cart) => {
    cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + getEffectiveUnitPrice(item) * Number(item.quantity || 0),
        0
    );
};

const isSameVariant = (aColor, aSize, aVariantId, bColor, bSize, bVariantId) => {
    if (aVariantId && bVariantId) {
        return aVariantId.toString() === bVariantId.toString();
    }
    return (aColor || null) === (bColor || null) && (aSize || null) === (bSize || null);
};

export const getCart = async (req, res) => {
    try {
        const userId = req.id;

        const cart = await Cart.findOne({ userId }).populate("items.productId");
        if (!cart) {
            return res.status(200).json({ success: true, cart: { items: [], totalPrice: 0 } });
        }
        return res.status(200).json({ success: true, cart });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const addToCart = async (req, res) => {
    try {
        const userId = req.id;
        const { productId, quantity = 1, variantId = null, color = null, size = null } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required"
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const addQty = Math.max(1, Number(quantity) || 1);

        const matchedVariant = Array.isArray(product.variants)
            ? product.variants.find((v) =>
                  variantId
                      ? v._id?.toString() === variantId.toString()
                      : (v.color || null) === (color || null) &&
                        (v.size || null) === (size || null)
              )
            : null;

        const regularPrice =
            matchedVariant?.price != null && matchedVariant?.price !== ""
                ? Number(matchedVariant.price)
                : Number(product.productPrice);

        const rawDiscount =
            matchedVariant?.discountedPrice != null && matchedVariant?.discountedPrice !== ""
                ? matchedVariant.discountedPrice
                : product.discountedPrice;

        const discountedPrice =
            rawDiscount !== undefined &&
            rawDiscount !== null &&
            rawDiscount !== "" &&
            !Number.isNaN(Number(rawDiscount))
                ? Number(rawDiscount)
                : null;

        const normalizedColor = matchedVariant?.color || color || null;
        const normalizedSize = matchedVariant?.size || size || null;
        const normalizedVariantId = matchedVariant?._id || variantId || null;

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({
                userId,
                items: [
                    {
                        productId,
                        variantId: normalizedVariantId,
                        color: normalizedColor,
                        size: normalizedSize,
                        quantity: addQty,
                        price: regularPrice,
                        discountedPrice,
                    }
                ],
                totalPrice: 0
            });
        } else {
            const itemIndex = cart.items.findIndex(
                (item) =>
                    item.productId.toString() === productId.toString() &&
                    isSameVariant(
                        item.color,
                        item.size,
                        item.variantId,
                        normalizedColor,
                        normalizedSize,
                        normalizedVariantId
                    )
            );

            if (itemIndex > -1) {
                cart.items[itemIndex].quantity += addQty;
                cart.items[itemIndex].price = regularPrice;
                cart.items[itemIndex].discountedPrice = discountedPrice;
                if (!cart.items[itemIndex].variantId && normalizedVariantId) {
                    cart.items[itemIndex].variantId = normalizedVariantId;
                }
            } else {
                cart.items.push({
                    productId,
                    variantId: normalizedVariantId,
                    color: normalizedColor,
                    size: normalizedSize,
                    quantity: addQty,
                    price: regularPrice,
                    discountedPrice,
                });
            }
        }

        recalculateTotal(cart);
        await cart.save();

        const populatedCart = await Cart.findById(cart._id).populate("items.productId");

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully",
            cart: populatedCart
        });
    } catch (error) {
        console.error("Add to Cart Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateQuantity = async (req, res) => {
    try {
        const userId = req.id;
        const { cartItemId, productId, color = null, size = null, variantId = null, type } = req.body;

        let cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({ success: false, message: "Cart not found" });
        }

        const item = cart.items.find((entry) => {
            if (cartItemId && entry._id?.toString() === cartItemId.toString()) {
                return true;
            }
            const entryProdId = entry.productId?._id
                ? entry.productId._id.toString()
                : entry.productId?.toString();
            return (
                productId &&
                entryProdId === productId.toString() &&
                isSameVariant(entry.color, entry.size, entry.variantId, color, size, variantId)
            );
        });

        if (!item) {
            return res.status(404).json({ success: false, message: "Item not found" });
        }

        if (type === "increase") item.quantity += 1;
        if (type === "decrease" && item.quantity > 1) item.quantity -= 1;

        recalculateTotal(cart);
        await cart.save();

        const populatedCart = await Cart.findById(cart._id).populate("items.productId");
        return res.status(200).json({ success: true, cart: populatedCart });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.id;
        const { cartItemId, productId, color = null, size = null, variantId = null } = req.body;

        if (!cartItemId && !productId) {
            return res.status(400).json({
                success: false,
                message: "Cart item ID or Product ID is required"
            });
        }

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter((entry) => {
            if (cartItemId) {
                return entry._id?.toString() !== cartItemId.toString();
            }
            const currentId = entry.productId?._id
                ? entry.productId._id.toString()
                : entry.productId?.toString();
            const sameProd = currentId && currentId === productId.toString();
            const sameVar = isSameVariant(
                entry.color,
                entry.size,
                entry.variantId,
                color,
                size,
                variantId
            );
            return !(sameProd && sameVar);
        });

        recalculateTotal(cart);
        await cart.save();

        const updatedCart = await Cart.findById(cart._id).populate("items.productId");

        return res.status(200).json({
            success: true,
            cart: updatedCart
        });
    } catch (error) {
        console.error("Remove from Cart Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};