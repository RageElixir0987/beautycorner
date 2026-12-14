import { Button } from "@base-ui/react";
import { ArrowLeft, MapPin, PackageCheck } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

const isDeliveredOrder = (status = "") =>
  String(status).trim().toLowerCase() === "delivered";

const getOrderStatusBadgeClasses = (status = "") => {
  const normalized = String(status).trim().toLowerCase();
  if (normalized === "delivered") {
    return "bg-green-800 text-white";
  }
  if (["paid", "success", "completed"].includes(normalized)) {
    return "bg-green-600 text-white";
  }
  if (["failed", "cancelled", "canceled", "rejected", "returned"].includes(normalized)) {
    return "bg-red-600 text-white";
  }
  return "bg-orange-400 text-white";
};

const OrderCard = ({ userOrder = [], loading = false, error = null }) => {
  const navigate = useNavigate();
  const ordersList = Array.isArray(userOrder) ? userOrder : [];

  return (
    <div className="px-3 sm:px-6 lg:pr-20 flex flex-col gap-3">
      <div className="w-full py-4 sm:p-6">
        <div className="flex items-center gap-4 mb-6">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-md border hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft />
          </Button>

          <h1 className="text-xl sm:text-2xl font-bold">Orders</h1>
        </div>

        {loading ? (
          <p className="text-gray-600 text-base sm:text-lg">Loading orders...</p>
        ) : error ? (
          <p className="text-red-600 text-base sm:text-lg">{error}</p>
        ) : ordersList.length === 0 ? (
          <p className="text-gray-800 text-lg sm:text-2xl">
            No orders found for this user
          </p>
        ) : (
          <div className="space-y-6 w-full">
            {ordersList.map((order) => {
              const shippingFee =
                typeof order.shipping === "number" ? order.shipping : 130;
              const orderTotal = order.amount ?? order.totalAmount;
              const addr = order.shippingAddress || {};
              const hasAddress =
                addr.fullName || addr.phone || addr.email || addr.address;
              const delivered = isDeliveredOrder(order.status);

              return (
                <div
                  key={order._id}
                  className="shadow-lg rounded-2xl p-4 sm:p-5 border border-gray-200 bg-white text-gray-900"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                    <h2 className="text-base sm:text-lg font-semibold break-all">
                      Order ID:{" "}
                      <span className="text-gray-600">{order._id}</span>
                    </h2>
                  </div>

                  <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">User:</span>{" "}
                        {order.user?.firstName || "Unknown"}{" "}
                        {order.user?.lastName}
                      </p>

                      <p className="text-sm text-gray-700 break-all">
                        Email: {order.user?.email || "N/A"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <PackageCheck
                        className={`w-5 h-5 transition-colors ${
                          delivered ? "text-green-800" : "text-gray-400"
                        }`}
                      />
                      <span
                        className={`${getOrderStatusBadgeClasses(
                          order.status
                        )} text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-lg`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Shipping Address Section */}
                  <div className="mb-4 p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs sm:text-sm">
                    <div className="flex items-center gap-1.5 font-semibold text-gray-900 mb-1">
                      <MapPin className="w-4 h-4 text-gray-600 shrink-0" />
                      <span>Shipping Address</span>
                    </div>
                    {hasAddress ? (
                      <div className="text-gray-700 space-y-0.5 pl-5">
                        {addr.fullName && (
                          <p className="font-medium text-gray-900 break-words">
                            {addr.fullName}
                          </p>
                        )}
                        {addr.phone && (
                          <p className="break-words">{addr.phone}</p>
                        )}
                        {addr.email && (
                          <p className="text-gray-500 break-all">{addr.email}</p>
                        )}
                        {addr.address && (
                          <p className="break-words">{addr.address}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 pl-5">
                        No shipping address recorded for this order.
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Products</h3>

                    <ul className="space-y-2">
                      {order.products?.map((product, index) => {
                        const normalPrice = Number(
                          product.price ?? product.productId?.productPrice ?? 0
                        );
                        const rawDiscount = Number(
                          product.discountedPrice ??
                            product.productId?.discountedPrice ??
                            product.productId?.discountPrice ??
                            0
                        );
                        const hasDiscount =
                          rawDiscount > 0 && rawDiscount < normalPrice;
                        const unitPrice = hasDiscount ? rawDiscount : normalPrice;

                        return (
                          <li
                            key={product._id || index}
                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-gray-50 p-3 rounded-lg gap-3 sm:gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                onClick={() =>
                                  navigate(`/products/${product?.productId?._id}`)
                                }
                                className="w-14 h-14 sm:w-16 sm:h-16 cursor-pointer object-contain shrink-0"
                                src={product.productId?.productImg?.[0]?.url}
                                alt={product.productId?.productName || "Product"}
                              />

                              <div className="w-full sm:w-[300px] min-w-0 space-y-1">
                                <p className="line-clamp-2 font-medium text-gray-900 text-sm sm:text-base">
                                  {product.productId?.productName}
                                </p>
                                {(product.color || product.size) && (
                                  <div className="flex flex-wrap gap-1.5 text-xs text-gray-600">
                                    {product.color && (
                                      <span className="bg-gray-200 px-2 py-0.5 rounded">
                                        Color: <strong>{product.color}</strong>
                                      </span>
                                    )}
                                    {product.size && (
                                      <span className="bg-gray-200 px-2 py-0.5 rounded">
                                        Size: <strong>{product.size}</strong>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span className="text-xs text-gray-500 break-all">
                              {product.productId?._id}
                            </span>

                            <span className="font-medium text-gray-900 text-sm sm:text-base shrink-0">
                              Rs {unitPrice} x {product.quantity}
                              {hasDiscount && (
                                <span className="ml-2 text-xs text-gray-400 line-through">
                                  Rs {normalPrice}
                                </span>
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-4 space-y-1 text-sm text-gray-700">
                    <p>Shipping: Rs {shippingFee}</p>
                    {orderTotal != null && (
                      <p className="font-bold text-gray-900 text-base">
                        Total: Rs {orderTotal}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;