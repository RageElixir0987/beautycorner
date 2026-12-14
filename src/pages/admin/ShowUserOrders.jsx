import OrderCard from '@/components/OrderCard'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

const ShowUserOrders = () => {
    const { userId } = useParams()
    const [userOrder, setUserOrder] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const getUserOrders = async () => {
        if (!userId) return
        setLoading(true)
        setError(null)
        try {
            const accessToken = localStorage.getItem("accessToken")
            const res = await axios.get(
                `${import.meta.env.VITE_URL}/api/v1/order/user-order/${userId}`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            )
            if (res.data.success) {
                setUserOrder(res.data.orders || [])
            } else {
                setError(res.data.message || "Failed to load orders")
            }
        } catch (err) {
            console.log(err)
            setError(err.response?.data?.message || "Failed to load orders")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getUserOrders()
    }, [userId])

    return (
        <div className='pl=[350px] py-20'>
        <OrderCard
            userOrder={userOrder}
            loading={loading}
            error={error}
        />
        </div>
    )
}

export default ShowUserOrders