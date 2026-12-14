import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Trash2 } from "lucide-react";

import userLogo from "../assets/images.png";
import { setCart } from "@/redux/productSlice";
import { toast } from "@/components/ui/toast";

const getCartItemPricing = (item) => {
    const prod = item?.productId || {};
    const matchedVariant = Array.isArray(prod?.variants)
        ? prod.variants.find((v) =>
              item?.variantId
                  ? v._id?.toString() === item.variantId.toString()
                  : (v.color || null) === (item?.color || null) &&
                    (v.size || null) === (item?.size || null)
          )
        : null;

    const regularPrice =
        item?.price != null && item?.price !== ""
            ? Number(item.price)
            : matchedVariant?.price != null && matchedVariant?.price !== ""
            ? Number(matchedVariant.price)
            : Number(prod.productPrice || 0);

    const rawDiscount =
        item?.discountedPrice !== undefined && item?.discountedPrice !== null
            ? item.discountedPrice
            : matchedVariant?.discountedPrice !== undefined && matchedVariant?.discountedPrice !== null
            ? matchedVariant.discountedPrice
            : prod.discountedPrice;

    const salePrice = Number(rawDiscount);
    const hasDiscount =
        rawDiscount !== undefined &&
        rawDiscount !== null &&
        rawDiscount !== "" &&
        !Number.isNaN(salePrice) &&
        salePrice > 0 &&
        salePrice < regularPrice;

    const unitPrice = hasDiscount ? salePrice : regularPrice;
    const quantity = Number(item?.quantity || 0);

    return {
        hasDiscount,
        regularPrice,
        salePrice,
        unitPrice,
        lineTotal: unitPrice * quantity,
    };
};

const Cart = () => {
    const { cart } = useSelector((store) => store.product);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const API = "https://beautycorner-1.onrender.com/api/v1/cart";
    const accessToken = localStorage.getItem("accessToken");

    const items = cart?.items || [];
    const subtotal = items.reduce(
        (sum, item) => sum + getCartItemPricing(item).lineTotal,
        0
    );
    const totalSavings = items.reduce((sum, item) => {
        const { hasDiscount, regularPrice, unitPrice } = getCartItemPricing(item);
        return hasDiscount
            ? sum + (regularPrice - unitPrice) * Number(item?.quantity || 0)
            : sum;
    }, 0);
    const shipping = subtotal > 1500 ? 0 : 130;
    const tax = subtotal * 0;
    const total = subtotal + shipping + tax;

    const loadCart = async () => {
        try {
            const res = await axios.get(API, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (res.data.success) {
                dispatch(setCart(res.data.cart));
            }
        } catch (error) {
            console.log("Load cart error:", error);
        }
    };

    const handleUpdateQuantity = async (item, type) => {
        const itemProductId =
            item?.productId?._id ||
            (typeof item?.productId === "string" ? item.productId : null);

        try {
            const res = await axios.put(
                `${API}/update`,
                {
                    cartItemId: item?._id,
                    productId: itemProductId,
                    color: item?.color || null,
                    size: item?.size || null,
                    variantId: item?.variantId || null,
                    type,
                },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            if (res.data.success) {
                dispatch(setCart(res.data.cart));
            }
        } catch (error) {
            console.log("Update quantity error:", error);
            toast.add({
                title: "Failed",
                description: "Unable to update quantity",
                type: "error",
            });
        }
    };

    const handleRemove = async (item) => {
        const itemProductId =
            item?.productId?._id ||
            (typeof item?.productId === "string" ? item.productId : null);

        if (!item?._id && !itemProductId) {
            toast.add({
                title: "Failed",
                description: "Missing product ID",
                type: "error",
            });
            return;
        }

        try {
            const res = await axios.delete(`${API}/remove`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                data: {
                    cartItemId: item?._id,
                    productId: itemProductId,
                    color: item?.color || null,
                    size: item?.size || null,
                    variantId: item?.variantId || null,
                },
            });

            if (res.data.success) {
                dispatch(setCart(res.data.cart));
                toast.add({
                    title: "Success",
                    description: "Product removed from cart",
                    type: "success",
                });
            }
        } catch (error) {
            console.log("Remove cart error:", error);
            toast.add({
                title: "Failed",
                description:
                    error?.response?.data?.message || "Unable to remove product",
                type: "error",
            });
        }
    };

    useEffect(() => {
        loadCart();
    }, [dispatch]);

    return (
        <div className="pt-25 bg-gray-50 min-h-screen">
            {items.length > 0 ? (
                <div className="max-w-6xl mx-auto px-4">
                    <h1 className="text-2xl font-bold text-gray-800 mb-7">
                        Shopping Cart
                    </h1>

                    <div className="max-w-7xl mx-auto flex gap-7 flex-col md:flex-row">
                        {/* Cart Products */}
                        <div className="flex flex-col gap-5 flex-1">
                            {items.map((product, index) => {
                                const {
                                    hasDiscount,
                                    regularPrice,
                                    unitPrice,
                                    lineTotal,
                                } = getCartItemPricing(product);

                                return (
                                    <Card key={product?._id || index}>
                                        <div className="flex justify-between items-center p-4 gap-4 flex-wrap">
                                            <div className="flex items-center gap-3 w-full md:w-[350px]">
                                                <img
                                                    src={
                                                        product?.productId?.productImg?.[0]?.url ||
                                                        userLogo
                                                    }
                                                    alt={product?.productId?.productName || "Product"}
                                                    className="w-25 h-25 object-contain"
                                                />

                                                <div className="w-[215px] space-y-1">
                                                    <h1 className="font-semibold truncate">
                                                        {product?.productId?.productName}
                                                    </h1>

                                                    {(product?.color || product?.size) && (
                                                        <div className="flex flex-wrap gap-1.5 text-xs text-gray-600">
                                                            {product?.color && (
                                                                <span className="bg-gray-100 px-2 py-0.5 rounded">
                                                                    Color: <strong className="font-medium text-gray-800">{product.color}</strong>
                                                                </span>
                                                            )}
                                                            {product?.size && (
                                                                <span className="bg-gray-100 px-2 py-0.5 rounded">
                                                                    Size: <strong className="font-medium text-gray-800">{product.size}</strong>
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}

                                                    {hasDiscount ? (
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-semibold text-gray-900">
                                                                Rs {unitPrice.toLocaleString("en-IN")}
                                                            </p>
                                                            <span className="text-xs text-gray-500 line-through">
                                                                Rs {regularPrice.toLocaleString("en-IN")}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <p>
                                                            Rs {regularPrice.toLocaleString("en-IN")}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Quantity */}
                                            <div className="flex gap-5 items-center">
                                                <Button
                                                    onClick={() =>
                                                        handleUpdateQuantity(product, "decrease")
                                                    }
                                                    variant="outline"
                                                    disabled={product?.quantity <= 1}
                                                >
                                                    -
                                                </Button>

                                                <span>{product?.quantity}</span>

                                                <Button
                                                    onClick={() =>
                                                        handleUpdateQuantity(product, "increase")
                                                    }
                                                    variant="outline"
                                                >
                                                    +
                                                </Button>
                                            </div>

                                            {/* Product Total */}
                                            <p className="font-semibold">
                                                Rs {lineTotal.toLocaleString("en-IN")}
                                            </p>

                                            {/* Remove */}
                                            <button
                                                onClick={() => handleRemove(product)}
                                                className="flex text-red-500 items-center gap-1 cursor-pointer"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Remove
                                            </button>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>

                        {/* Order Summary */}
                        <div className="w-full md:w-[400px]">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Order Summary</CardTitle>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    <div className="flex justify-between">
                                        <span>SubTotal ({items.length})</span>
                                        <span>Rs {subtotal.toLocaleString("en-IN")}</span>
                                    </div>

                                    {totalSavings > 0 && (
                                        <div className="flex justify-between text-green-700 text-sm font-medium">
                                            <span>Discount</span>
                                            <span>- Rs {totalSavings.toLocaleString("en-IN")}</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between">
                                        <span>Shipping</span>
                                        <span>Rs {shipping}</span>
                                    </div>

                                    <Separator />

                                    <div className="flex justify-between font-bold text-lg">
                                        <span>Total</span>
                                        <span>Rs {total.toFixed(2)}</span>
                                    </div>

                                    <div className="space-y-3 pt-4">
                                        <Button
                                            onClick={() => navigate("/address")}
                                            className="w-full bg-gray-600"
                                        >
                                            PLACE ORDER
                                        </Button>

                                        <Button
                                            variant="outline"
                                            className="w-full bg-transparent"
                                            onClick={() => navigate("/products")}
                                        >
                                            Continue Shopping
                                        </Button>
                                    </div>

                                    <div className="text-sm text-muted-foreground pt-4">
                                        <p>* 📦 Free shipping on order over Rs 1500</p>
                                        <p>* 🔍 Check Before You Pay!</p>
                                        <p>* 🔒 Secure checkout with SSL encryption</p>
                                        <p>* 🛡️ 100% Secure Checkout ✅</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                    <div className="bg-gray-100 p-6 rounded-full">
                        <ShoppingCart className="w-16 h-16 text-gray-600" />
                    </div>

                    <h2 className="mt-6 text-2xl font-bold text-gray-800">
                        Your Cart is Empty
                    </h2>

                    <p className="mt-2 text-gray-600">
                        Looks like you haven't added anything to your cart yet.
                    </p>

                    <Button
                        onClick={() => navigate("/products")}
                        className="mt-6 cursor-pointer bg-gray-600 text-white py-3 px-6 hover:bg-gray-800"
                    >
                        Start Shopping
                    </Button>
                </div>
            )}
        </div>
    );
};

export default Cart;