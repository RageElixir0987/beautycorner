import React from "react";
import { Button } from "./ui/button";
import { ShoppingCart, Star } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { toast } from "./ui/toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setCart } from "@/redux/productSlice";
import axios from "axios";

const API_BASE = import.meta.env.VITE_BACKEND_URL || "https://beautycorner-1.onrender.com";

const DiscountHangTag = ({ discountPercent }) => (
    <div
        aria-label={`${discountPercent}% off`}
        className="relative inline-flex items-center justify-center select-none pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]"
    >
        <svg
            viewBox="0 0 156 54"
            className="w-[82px] h-[28px] sm:w-[98px] sm:h-[34px] overflow-visible"
            aria-hidden="true"
        >
            <g transform="rotate(-10 88 29)">
                <path
                    d="M 42 29 C 24 14, 4 16, 4 25 C 4 34, 24 36, 42 29"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <path
                    d="M 52 10 L 146 10 Q 152 10 152 16 L 152 42 Q 152 48 146 48 L 52 48 L 36 31 Q 34 29 36 27 Z"
                    fill="#dc2626"
                    stroke="#991b1b"
                    strokeWidth="1.2"
                />

                <path
                    d="M 53 11.5 L 145.5 11.5 Q 150.5 11.5 150.5 16.5 L 150.5 23 L 43 23 L 53 11.5 Z"
                    fill="#ffffff"
                    opacity="0.14"
                />

                <circle
                    cx="46"
                    cy="29"
                    r="3.8"
                    fill="#ffffff"
                    stroke="#7f1d1d"
                    strokeWidth="1"
                />

                <text
                    x="102"
                    y="34"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="16"
                    fontWeight="800"
                    letterSpacing="0.4"
                >
                    {discountPercent}% OFF
                </text>
            </g>
        </svg>
    </div>
);

const RatingBadge = ({ averageRating, numReviews }) => {
    const count = Number(numReviews || 0);
    const avg = Number(averageRating || 0);

    return (
        <div
            className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] sm:text-xs font-medium text-gray-800 w-fit"
            aria-label={
                count > 0
                    ? `Rated ${avg.toFixed(1)} out of 5 from ${count} reviews`
                    : "No reviews yet"
            }
        >
            <Star
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${
                    count > 0
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-300"
                }`}
            />
            {count > 0 ? (
                <>
                    <span className="font-semibold text-gray-900">
                        {avg.toFixed(1)}
                    </span>
                    <span className="text-gray-500">({count})</span>
                </>
            ) : (
                <span className="text-gray-500">New</span>
            )}
        </div>
    );
};

const ProductCard = ({ product, loading = false }) => {
    const accessToken = localStorage.getItem("accessToken");
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const addToCart = async (productId) => {
        try {
            const res = await axios.post(
                `${API_BASE}/api/v1/cart/add`,
                { productId },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            if (res.data.success) {
                toast.add({
                    title: "Success",
                    description: "Product added to Cart",
                    type: "success",
                });
                dispatch(setCart(res.data.cart));
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return (
            <div className="shadow-lg rounded-lg overflow-hidden h-max min-w-0 bg-white">
                <div className="w-full aspect-square">
                    <Skeleton className="w-full h-full rounded-lg" />
                </div>

                <div className="px-2 sm:px-3 space-y-2 my-2">
                    <Skeleton className="w-3/4 h-4" />
                    <Skeleton className="w-1/2 h-4" />
                    <Skeleton className="w-full h-8" />
                </div>
            </div>
        );
    }

    if (!product) return null;

    const {
        productImg,
        productPrice,
        discountedPrice,
        productName,
        averageRating,
        numReviews,
        reviews,
    } = product;

    const derivedCount =
        numReviews !== undefined && numReviews !== null
            ? Number(numReviews)
            : Array.isArray(reviews)
            ? reviews.length
            : 0;

    const derivedAvg =
        averageRating !== undefined && averageRating !== null
            ? Number(averageRating)
            : Array.isArray(reviews) && reviews.length > 0
            ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
              reviews.length
            : 0;

    const regularPrice = Number(productPrice || 0);
    const salePrice = Number(discountedPrice);
    const hasDiscount =
        discountedPrice !== undefined &&
        discountedPrice !== null &&
        discountedPrice !== "" &&
        !Number.isNaN(salePrice) &&
        salePrice > 0 &&
        regularPrice > 0 &&
        salePrice < regularPrice;

    const discountPercent = hasDiscount
        ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
        : 0;

    return (
        <div className="shadow-lg rounded-lg overflow-hidden h-max min-w-0 bg-white">
            <div className="relative w-full aspect-square overflow-hidden">
                {hasDiscount && discountPercent > 0 && (
                    <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10">
                        <DiscountHangTag discountPercent={discountPercent} />
                    </div>
                )}

                <img
                    onClick={() => navigate(`/products/${product._id}`)}
                    src={productImg?.[0]?.url || ""}
                    alt={productName || "Product"}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105 cursor-pointer"
                />
            </div>

            <div className="px-2 sm:px-3 pt-2 space-y-1.5 min-w-0">
                <h1 className="font-semibold text-xs sm:text-base h-8 sm:h-12 line-clamp-2 leading-snug">
                    {productName}
                </h1>

                <RatingBadge averageRating={derivedAvg} numReviews={derivedCount} />

                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {hasDiscount ? (
                        <>
                            <h2 className="font-bold text-xs sm:text-base text-gray-900">
                                Rs {salePrice.toLocaleString("en-IN")}
                            </h2>
                            <span className="text-[11px] sm:text-sm text-gray-500 line-through">
                                Rs {regularPrice.toLocaleString("en-IN")}
                            </span>
                        </>
                    ) : (
                        <h2 className="font-bold text-xs sm:text-base">
                            Rs {regularPrice.toLocaleString("en-IN")}
                        </h2>
                    )}
                </div>

                <Button
                    onClick={() => addToCart(product._id)}
                    className="bg-gray-800 hover:bg-gray-900 mb-2.5 sm:mb-3 mt-1 w-full text-xs sm:text-sm h-8 sm:h-10 px-2 sm:px-4 cursor-pointer"
                >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 shrink-0" />
                    <span className="truncate">Add to Cart</span>
                </Button>
            </div>
        </div>
    );
};

export default ProductCard;