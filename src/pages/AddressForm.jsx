import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import easypaisaLogo from "@/assets/Easypaisa.jpg";
import jazzcashLogo from "@/assets/Jazzcash.png";
import {
    addAddress,
    deleteAddress,
    setCart,
    setSelectedAddress,
} from "@/redux/productSlice";
import axios from "axios";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const getItemEffectivePrice = (item) => {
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

    return {
        hasDiscount,
        regularPrice,
        salePrice: hasDiscount ? salePrice : null,
        unitPrice: hasDiscount ? salePrice : regularPrice,
    };
};

const AddressForm = () => {
    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        email: "",
        address: "",
    });
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { cart, addresses, selectedAddress } = useSelector(
        (store) => store.product
    );
    const [showForm, setShowForm] = useState(
        addresses?.length > 0 ? false : true
    );
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const baseUrl = import.meta.env.VITE_URL || "https://beautycorner-1.onrender.com";

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
        if (
            !formData.fullName.trim() ||
            !formData.phone.trim() ||
            !formData.email.trim() ||
            !formData.address.trim()
        ) {
            alert("Please fill in all address fields");
            return;
        }
        dispatch(addAddress(formData));
        setFormData({ fullName: "", phone: "", email: "", address: "" });
        setShowForm(false);
    };

    const items = cart?.items || [];
    const subtotal = items.reduce(
        (sum, item) =>
            sum + getItemEffectivePrice(item).unitPrice * Number(item.quantity || 0),
        0
    );
    const totalSavings = items.reduce((sum, item) => {
        const { hasDiscount, regularPrice, unitPrice } = getItemEffectivePrice(item);
        return hasDiscount
            ? sum + (regularPrice - unitPrice) * Number(item.quantity || 0)
            : sum;
    }, 0);
    const shipping = subtotal > 1500 ? 0 : 130;
    const total = subtotal + shipping;

    const handlePlaceOrder = async () => {
        if (selectedAddress === null || !addresses[selectedAddress]) return;

        if (paymentMethod !== "COD") {
            alert("Easypaisa and JazzCash are coming soon. Please use Cash on Delivery.");
            return;
        }

        const accessToken = localStorage.getItem("accessToken");
        setIsSubmitting(true);

        try {
            const { data } = await axios.post(
                `${baseUrl}/api/v1/order/cod`,
                {
                    products: items.map((item) => {
                        const pricing = getItemEffectivePrice(item);
                        return {
                            productId: item.productId._id,
                            variantId: item.variantId || null,
                            quantity: item.quantity,
                            price: pricing.regularPrice,
                            discountedPrice: pricing.salePrice,
                            color: item.color || null,
                            size: item.size || null,
                        };
                    }),
                    shipping,
                    amount: total,
                    paymentMethod: "COD",
                    shippingAddress: addresses[selectedAddress],
                },
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );

            if (!data.success) {
                alert(data.message || "Failed to place Cash on Delivery order");
                return;
            }

            dispatch(setCart({ items: [], totalPrice: 0 }));
            navigate("/order-success");
        } catch (error) {
            console.error("COD checkout error:", error);
            alert(error.response?.data?.message || "Error placing Cash on Delivery order");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 py-6 sm:py-10 overflow-x-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 items-start gap-6 sm:gap-8 lg:gap-12 max-w-6xl mx-auto">
                {/* Left Column: Address & Payment */}
                <div className="w-full min-w-0 space-y-4 p-4 sm:p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
                    {showForm ? (
                        <>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Delivery Address
                            </h2>
                            <div className="space-y-1.5">
                                <Label htmlFor="fullName">Fullname</Label>
                                <Input
                                    id="fullName"
                                    name="fullName"
                                    required
                                    placeholder="John Doe"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full min-w-0"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    required
                                    placeholder="+92 9876543210"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full min-w-0"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    required
                                    placeholder="beautycorner@gmail.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full min-w-0"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    name="address"
                                    required
                                    placeholder="123 street"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="w-full min-w-0"
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                <Button onClick={handleSave} className="w-full cursor-pointer">
                                    Save & Continue
                                </Button>
                                {addresses?.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowForm(false)}
                                        className="w-full sm:w-auto cursor-pointer"
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4 min-w-0">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Saved Addresses
                            </h2>

                            {addresses.map((addr, index) => (
                                <div
                                    key={index}
                                    onClick={() => dispatch(setSelectedAddress(index))}
                                    className={`border p-3.5 sm:p-4 rounded-md cursor-pointer relative min-w-0 transition ${
                                        selectedAddress === index
                                            ? "border-blue-800 bg-blue-50"
                                            : "border-gray-300 bg-white"
                                    }`}
                                >
                                    <div className="pr-14 space-y-0.5 text-xs sm:text-sm min-w-0">
                                        <p className="font-medium break-words text-gray-900">
                                            {addr.fullName}
                                        </p>
                                        <p className="break-words text-gray-700">{addr.phone}</p>
                                        <p className="break-all text-gray-700">{addr.email}</p>
                                        <p className="break-words text-gray-700">{addr.address}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            dispatch(deleteAddress(index));
                                        }}
                                        className="absolute top-3 right-3 text-red-500 hover:text-red-700 text-xs sm:text-sm font-medium cursor-pointer"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full cursor-pointer"
                                onClick={() => setShowForm(true)}
                            >
                                + Add New Address
                            </Button>

                            {/* Payment Method */}
                            <div className="border rounded-md p-3.5 space-y-2.5 min-w-0 bg-white">
                                <p className="text-sm font-semibold text-gray-900">
                                    Payment Method
                                </p>

                                <label className="flex items-start gap-2.5 p-2.5 rounded-md border border-gray-800 bg-gray-50 text-xs sm:text-sm cursor-pointer leading-snug">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="COD"
                                        checked={paymentMethod === "COD"}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="mt-0.5 shrink-0"
                                    />
                                    <span className="font-medium text-gray-900">
                                        Cash on Delivery (Pay cash upon delivery)
                                    </span>
                                </label>

                                {/* Coming Soon: Easypaisa */}
                                <div className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-gray-200 bg-gray-50/70 opacity-65 select-none">
                                    <label className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-500 cursor-not-allowed min-w-0">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="EASYPAISA"
                                            disabled
                                            className="shrink-0 cursor-not-allowed"
                                        />
                                        <span className="flex items-center gap-2 min-w-0">
                                            <img
                                                src={easypaisaLogo}
                                                alt="Easypaisa"
                                                className="w-6 h-6 sm:w-7 sm:h-7 object-contain rounded shrink-0"
                                            />
                                            <span className="truncate">Easypaisa</span>
                                        </span>
                                    </label>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                                        Coming Soon
                                    </span>
                                </div>

                                {/* Coming Soon: JazzCash */}
                                <div className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-gray-200 bg-gray-50/70 opacity-65 select-none">
                                    <label className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-500 cursor-not-allowed min-w-0">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="JAZZCASH"
                                            disabled
                                            className="shrink-0 cursor-not-allowed"
                                        />
                                        <span className="flex items-center gap-2 min-w-0">
                                            <img
                                                src={jazzcashLogo}
                                                alt="JazzCash"
                                                className="w-6 h-6 sm:w-7 sm:h-7 object-contain rounded shrink-0"
                                            />
                                            <span className="truncate">JazzCash</span>
                                        </span>
                                    </label>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                                        Coming Soon
                                    </span>
                                </div>
                            </div>

                            <Button
                                type="button"
                                disabled={selectedAddress === null || isSubmitting || items.length === 0}
                                onClick={handlePlaceOrder}
                                className="w-full h-auto py-2.5 px-4 text-xs sm:text-sm whitespace-normal leading-snug bg-gray-800 hover:bg-gray-900 cursor-pointer"
                            >
                                {isSubmitting
                                    ? "Placing Order..."
                                    : "Place Cash on Delivery Order"}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Right Column: Order Summary */}
                <div className="w-full min-w-0 space-y-4">
                    <Card className="w-full min-w-0">
                        <CardHeader className="px-4 sm:px-6">
                            <CardTitle className="text-lg sm:text-xl">Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3.5 px-4 sm:px-6 text-sm sm:text-base">
                            <div className="flex justify-between gap-2">
                                <span>Subtotal ({items.length}) items</span>
                                <span className="font-medium shrink-0">
                                    Rs {subtotal.toLocaleString("en-IN")}
                                </span>
                            </div>
                            {totalSavings > 0 && (
                                <div className="flex justify-between gap-2 text-green-700 text-xs sm:text-sm font-medium">
                                    <span>Discount</span>
                                    <span className="shrink-0">
                                        - Rs {totalSavings.toLocaleString("en-IN")}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between gap-2">
                                <span>Shipping</span>
                                <span className="font-medium shrink-0">Rs {shipping}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between gap-2 font-bold text-base sm:text-lg">
                                <span>Total</span>
                                <span className="shrink-0">Rs {total}</span>
                            </div>
                            <div className="text-xs sm:text-sm text-muted-foreground pt-3 space-y-1">
                                <p>* 📦 Free shipping on order over Rs 1500</p>
                                <p>* 🔍 Check Before You Pay!</p>
                                <p>* 🔒 Secure checkout with SSL encryption</p>
                                <p>* 🛡️ 100% Secure Checkout ✅</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="w-full min-w-0">
                        <CardContent className="p-4 sm:p-6">
                            <Button
                                type="button"
                                onClick={() => navigate("/products")}
                                className="w-full h-auto py-3 px-4 flex flex-col items-center gap-1 whitespace-normal text-center cursor-pointer"
                            >
                                <span className="text-xs sm:text-sm font-medium">
                                    Oops.. Did you forgot something?
                                </span>
                                <span className="text-sm sm:text-base font-semibold underline">
                                    Continue Shopping
                                </span>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AddressForm;