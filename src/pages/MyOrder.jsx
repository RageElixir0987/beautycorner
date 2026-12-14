import React, { useEffect, useState } from "react";
import axios from "axios";
import OrderCard from "@/components/OrderCard";

const MyOrder = () => {
    const [userorder, setUserOrder] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getUserOrders = async () => {
        setLoading(true);
        setError("");
        try {
            const accessToken = localStorage.getItem("accessToken");
            const baseUrl = import.meta.env.VITE_URL || "https://beautycorner-1.onrender.com";
            const res = await axios.get(`${baseUrl}/api/v1/order/myorder`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (res.data?.success) {
                const ordersList = Array.isArray(res.data.orders)
                    ? res.data.orders
                    : Array.isArray(res.data.data)
                        ? res.data.data
                        : [];
                setUserOrder(ordersList);
            } else {
                setUserOrder([]);
            }
        } catch (err) {
            console.error("Get user orders error:", err);
            setError(err?.response?.data?.message || "Failed to load orders");
            setUserOrder([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getUserOrders();
    }, []);

    return (
        <OrderCard userOrder={userorder} loading={loading} error={error} />
    );
};

export default MyOrder;