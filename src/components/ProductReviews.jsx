import React, { useEffect, useState } from "react";
import axios from "axios";
import { Star, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { updateProductInStore } from "@/redux/productSlice";
import { toast } from "./ui/toast";

const API_BASE = import.meta.env.VITE_BACKEND_URL || "https://beautycorner-1.onrender.com";

const StarRow = ({ rating, size = 16, interactive = false, onSelect }) => (
    <div className="inline-flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= rating;
            if (interactive) {
                return (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onSelect(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    >
                        <Star
                            size={size}
                            className={filled ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                        />
                    </button>
                );
            }
            return (
                <Star
                    key={star}
                    size={size}
                    className={filled ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                />
            );
        })}
    </div>
);

const ProductReviews = ({ product }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((store) => store.user);
    const accessToken = localStorage.getItem("accessToken");

    const currentUserId = user?._id || user?.id || null;
    const reviews = Array.isArray(product?.reviews) ? product.reviews : [];

    const existingUserReview = currentUserId
        ? reviews.find((r) => r.user?.toString() === currentUserId.toString())
        : null;

    const [rating, setRating] = useState(existingUserReview?.rating || 5);
    const [comment, setComment] = useState(existingUserReview?.comment || "");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (existingUserReview) {
            setRating(existingUserReview.rating);
            setComment(existingUserReview.comment);
        } else {
            setRating(5);
            setComment("");
        }
    }, [product?._id, existingUserReview?._id, existingUserReview?.rating, existingUserReview?.comment]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!accessToken) {
            toast.add({
                title: "Login Required",
                description: "Please log in to leave a review.",
                type: "error",
            });
            return;
        }

        if (!comment.trim()) {
            toast.add({
                title: "Comment Required",
                description: "Please enter a short comment with your rating.",
                type: "error",
            });
            return;
        }

        try {
            setSubmitting(true);
            const res = await axios.post(
                `${API_BASE}/api/v1/product/${product._id}/review`,
                { rating, comment: comment.trim() },
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );

            if (res.data?.success) {
                if (res.data.product) {
                    dispatch(updateProductInStore(res.data.product));
                }
                toast.add({
                    title: "Success",
                    description: res.data.message || "Review saved",
                    type: "success",
                });
            }
        } catch (error) {
            toast.add({
                title: "Error",
                description: error.response?.data?.message || "Could not save review",
                type: "error",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!accessToken) return;
        try {
            setSubmitting(true);
            const res = await axios.delete(
                `${API_BASE}/api/v1/product/${product._id}/review`,
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            if (res.data?.success) {
                if (res.data.product) {
                    dispatch(updateProductInStore(res.data.product));
                }
                setRating(5);
                setComment("");
                toast.add({
                    title: "Deleted",
                    description: "Your review was removed",
                    type: "success",
                });
            }
        } catch (error) {
            toast.add({
                title: "Error",
                description: error.response?.data?.message || "Could not delete review",
                type: "error",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const avg = Number(product?.averageRating || 0).toFixed(1);
    const count = product?.numReviews ?? reviews.length;

    return (
        <section className="mt-14 border-t pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <StarRow rating={Math.round(Number(avg))} size={18} />
                        <span className="font-semibold text-gray-800">{avg}</span>
                        <span className="text-sm text-gray-500">
                            ({count} {count === 1 ? "review" : "reviews"})
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                <form
                    onSubmit={handleSubmit}
                    className="md:col-span-1 bg-white border rounded-lg p-4 space-y-4 shadow-sm"
                >
                    <h3 className="font-semibold text-gray-900">
                        {existingUserReview ? "Update Your Review" : "Write a Review"}
                    </h3>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Star Rating
                        </label>
                        <StarRow
                            rating={rating}
                            size={22}
                            interactive
                            onSelect={(val) => setRating(val)}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="review-comment"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Comment
                        </label>
                        <textarea
                            id="review-comment"
                            rows={4}
                            maxLength={1000}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share your experience with this product..."
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white text-sm font-semibold py-2 px-4 rounded-md cursor-pointer"
                        >
                            {submitting
                                ? "Saving..."
                                : existingUserReview
                                ? "Update Review"
                                : "Submit Review"}
                        </button>

                        {existingUserReview && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={submitting}
                                aria-label="Delete your review"
                                className="p-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                    </div>
                </form>

                <div className="md:col-span-2 space-y-4">
                    {reviews.length === 0 ? (
                        <p className="text-gray-500 text-sm bg-gray-50 border rounded-lg p-6">
                            No reviews yet. Be the first to rate this product.
                        </p>
                    ) : (
                        reviews.map((rev) => (
                            <div
                                key={rev._id || rev.user}
                                className="bg-white border rounded-lg p-4 space-y-2 shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-gray-900 text-sm">
                                        {rev.userName || "Customer"}
                                    </span>
                                    <StarRow rating={rev.rating} size={15} />
                                </div>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                    {rev.comment}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductReviews;