import { Input } from '@/components/ui/input'
import { Edit, Search, Trash2 } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useDispatch, useSelector } from 'react-redux'
import { Card } from '@/components/ui/card'
import { Button } from "@/components/ui/button"
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { setProducts } from '@/redux/productSlice'
import { toast } from '@/components/ui/toast'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const getEffectivePrice = (product) => {
    const regular = Number(product.productPrice);
    const sale = Number(product.discountedPrice);
    const hasDiscount =
        product.discountedPrice !== undefined &&
        product.discountedPrice !== null &&
        product.discountedPrice !== "" &&
        !Number.isNaN(sale) &&
        sale > 0 &&
        sale < regular;

    return {
        hasDiscount,
        regularPrice: regular,
        salePrice: sale,
        effectivePrice: hasDiscount ? sale : regular,
        discountPercent: hasDiscount
            ? Math.round(((regular - sale) / regular) * 100)
            : 0,
    };
};

const AdminProduct = () => {
    const { products = [] } = useSelector(store => store.product)
    const [searchTerm, setSearchTerm] = useState("")
    const [sortOrder, setSortOrder] = useState("")
    const dispatch = useDispatch()
    let filteredProducts = products.filter((product) =>
        product.productName.toLowerCase().includes(searchTerm.toLocaleLowerCase()) ||
        product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (sortOrder === 'Low To High') {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => getEffectivePrice(a).effectivePrice - getEffectivePrice(b).effectivePrice
        )
    }
    if (sortOrder === 'High To Low') {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => getEffectivePrice(b).effectivePrice - getEffectivePrice(a).effectivePrice
        )
    }

    const navigate = useNavigate()
    const accessToken = localStorage.getItem("accessToken")

    useEffect(() => {
        const getAllProducts = async () => {
            try {
                const res = await axios.get(
                    'https://beautycorner-1.onrender.com/api/v1/product/getallproducts'
                )

                if (res.data.success) {
                    dispatch(setProducts(res.data.products || []))
                }
            } catch (error) {
                toast.add({
                    title: "Failed",
                    description: error.response?.data?.message || "Failed to load products",
                    type: "error"
                })
            }
        }

        getAllProducts()
    }, [dispatch])

    const deleteProductHandler = async (productId) => {
        try {
            const remainingProducts = products.filter((product) => product._id !== productId)
            const res = await axios.delete(`https://beautycorner-1.onrender.com/api/v1/product/delete/${productId}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            })
            if (res.data.success) {
                toast.add({
                    title: "Success",
                    description: "product deleted successfully",
                    type: "success"
                });
                dispatch(setProducts(remainingProducts))
            }
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <div className='pl-[50px] py-20 pr-20 flex flex-col gap-3 min-h-screen bg-gray-100'>

            <div className='flex justify-between'>
                <div className='relative bg-white rounded-lg'>
                    <Input
                        type='text'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder='Search Product...'
                        className='w-[400px] items-center'
                    />
                    <Search
                        className='absolute right-3 top-2.5 text-gray-500' size={18} />
                </div>

                <Select onValueChange={(value) => setSortOrder(value)}>
                    <SelectTrigger className="w-[200px] bg-white">
                        <SelectValue placeholder="Sort by Price" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="Low To High">
                            Price: Low to High
                        </SelectItem>
                        <SelectItem value="High To Low">
                            Price: High to Low
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {filteredProducts.map((product) => {
                const { hasDiscount, regularPrice, salePrice, discountPercent } = getEffectivePrice(product);

                return (
                    <Card key={product._id} className="px-4">
                        <div className='flex items-center justify-between'>

                            <div className='flex gap-2 items-center'>
                                <img
                                    src={product.productImg?.[0]?.url}
                                    alt={product.productName}
                                    className='w-25 h-25 object-cover'
                                />

                                <h1 className='font-bold w-96 text-gray-700'>
                                    {product.productName}
                                </h1>
                            </div>

                            <div className='flex items-center gap-2'>
                                {hasDiscount ? (
                                    <>
                                        <h1 className='font-bold text-gray-900'>
                                            Rs {salePrice.toLocaleString("en-IN")}
                                        </h1>
                                        <span className='text-sm text-gray-500 line-through'>
                                            Rs {regularPrice.toLocaleString("en-IN")}
                                        </span>
                                        <span className='bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded'>
                                            {discountPercent}% OFF
                                        </span>
                                    </>
                                ) : (
                                    <h1 className='font-semibold text-gray-800'>
                                        Rs {regularPrice.toLocaleString("en-IN")}
                                    </h1>
                                )}
                            </div>

                            <div className='flex gap-3'>
                                <Button
                                    variant="outline"
                                    onClick={() => navigate(`/dashboard/edit-product/${product._id}`)}
                                >
                                    <Edit size={16} />
                                    Edit
                                </Button>

                                <AlertDialog>
                                    <AlertDialogTrigger render={<Button variant="outline" />}>
                                        <Trash2 className='text-red-500 cursor-pointer' />
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete your account
                                                from our servers.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => {
                                                console.log("Button clicked", product._id);
                                                deleteProductHandler(product._id)
                                            }}
                                            >
                                                Continue</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    </Card>
                );
            })}

            {products.length === 0 && (
                <p className="text-center text-gray-500 mt-10">
                    No products available.
                </p>
            )}

        </div>
    )
}

export default AdminProduct