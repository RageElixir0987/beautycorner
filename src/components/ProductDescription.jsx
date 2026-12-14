import React, { useEffect, useMemo, useState } from 'react';
import { Input } from '@base-ui/react';
import { ShoppingCart } from 'lucide-react';
import axios from 'axios';
import { toast } from './ui/toast';
import { useDispatch } from 'react-redux';
import { setCart } from '@/redux/productSlice';

const ProductDesc = ({ product }) => {
    const accessToken = localStorage.getItem('accessToken');
    const dispatch = useDispatch();

    const variants = Array.isArray(product?.variants) ? product.variants : [];

    const colors = useMemo(
        () => [...new Set(variants.map((v) => v.color).filter(Boolean))],
        [variants]
    );

    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        if (variants.length > 0) {
            const firstColor = variants[0].color || "";
            setSelectedColor(firstColor);
            const sizesForColor = variants
                .filter((v) => v.color === firstColor)
                .map((v) => v.size);
            setSelectedSize(sizesForColor[0] || "");
        } else {
            setSelectedColor("");
            setSelectedSize("");
        }
    }, [product?._id]);

    const availableSizes = useMemo(() => {
        if (!selectedColor) {
            return [...new Set(variants.map((v) => v.size).filter(Boolean))];
        }
        return [
            ...new Set(
                variants
                    .filter((v) => v.color === selectedColor)
                    .map((v) => v.size)
                    .filter(Boolean)
            )
        ];
    }, [variants, selectedColor]);

    const handleSelectColor = (color) => {
        setSelectedColor(color);
        const matchingSizes = variants
            .filter((v) => v.color === color)
            .map((v) => v.size);
        if (!matchingSizes.includes(selectedSize)) {
            setSelectedSize(matchingSizes[0] || "");
        }
    };

    if (!product) return null;

    const activeVariant =
        variants.find(
            (v) =>
                (!selectedColor || v.color === selectedColor) &&
                (!selectedSize || v.size === selectedSize)
        ) || null;

    const regularPrice =
        activeVariant?.price != null && activeVariant?.price !== ""
            ? Number(activeVariant.price)
            : Number(product.productPrice);

    const rawDiscount =
        activeVariant?.discountedPrice != null && activeVariant?.discountedPrice !== ""
            ? activeVariant.discountedPrice
            : product.discountedPrice;

    const salePrice = Number(rawDiscount);
    const hasDiscount =
        rawDiscount !== undefined &&
        rawDiscount !== null &&
        rawDiscount !== "" &&
        !Number.isNaN(salePrice) &&
        salePrice > 0 &&
        salePrice < regularPrice;

    const discountPercent = hasDiscount
        ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
        : 0;

    const addToCart = async (productId) => {
        if (variants.length > 0 && (!selectedColor || !selectedSize)) {
            toast.add({
                title: 'Select Variant',
                description: 'Please choose both a color and size',
                type: 'error'
            });
            return;
        }

        try {
            const res = await axios.post(
                'https://beautycorner-1.onrender.com/api/v1/cart/add',
                {
                    productId,
                    quantity: Math.max(1, Number(quantity) || 1),
                    variantId: activeVariant?._id || null,
                    color: selectedColor || null,
                    size: selectedSize || null,
                },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );

            if (res.data.success) {
                toast.add({
                    title: 'Success',
                    description: 'Product added to Cart',
                    type: 'success'
                });

                dispatch(setCart(res.data.cart));
            }
        } catch (error) {
            console.error(error);

            toast.add({
                title: 'Error',
                description: error.response?.data?.message || 'Failed to add product to cart',
                type: 'error'
            });
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <h1 className="font-bold text-4xl text-gray-800">
                {product.productName}
            </h1>

            <p className="text-gray-800">
                {product.category} | {product.brand}
            </p>

            <div className="flex items-center gap-3 flex-wrap">
                {hasDiscount ? (
                    <>
                        <span className="text-gray-900 font-bold text-2xl">
                            Rs {salePrice}
                        </span>
                        <span className="text-gray-500 line-through text-lg">
                            Rs {regularPrice}
                        </span>
                        <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                            {discountPercent}% OFF
                        </span>
                    </>
                ) : (
                    <span className="text-gray-700 font-bold text-2xl">
                        Rs {regularPrice}
                    </span>
                )}
            </div>

            {/* Color Selector */}
            {colors.length > 0 && (
                <div className="flex flex-col gap-2">
                    <p className="text-gray-800 font-semibold text-sm">
                        Color : <span className="font-normal">{selectedColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {colors.map((color) => (
                            <button
                                key={color}
                                type="button"
                                onClick={() => handleSelectColor(color)}
                                className={`px-3 py-1.5 rounded-md border text-sm font-medium cursor-pointer ${
                                    selectedColor === color
                                        ? "bg-gray-900 text-white border-gray-900"
                                        : "bg-white text-gray-800 border-gray-300 hover:border-gray-500"
                                }`}
                            >
                                {color}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Size Selector */}
            {availableSizes.length > 0 && (
                <div className="flex flex-col gap-2">
                    <p className="text-gray-800 font-semibold text-sm">
                        Size : <span className="font-normal">{selectedSize}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {availableSizes.map((size) => (
                            <button
                                key={size}
                                type="button"
                                onClick={() => setSelectedSize(size)}
                                className={`px-3 py-1.5 rounded-md border text-sm font-medium cursor-pointer ${
                                    selectedSize === size
                                        ? "bg-gray-900 text-white border-gray-900"
                                        : "bg-white text-gray-800 border-gray-300 hover:border-gray-500"
                                }`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <p className="text-muted-foreground">
                {product.productDescription}
            </p>

            <div className="flex gap-2 items-center w-[300px]">
                <p className="text-gray-800 font-semibold">
                    Quantity :
                </p>

                <Input
                    type="number"
                    className="w-20"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    min={1}
                />
            </div>

            <button
                type="button"
                onClick={() => addToCart(product._id)}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#374151';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#1f2937';
                }}
                style={{
                    backgroundColor: '#1f2937',
                    color: '#ffffff',
                    width: '264px',
                    height: '40px',
                    border: 'none',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                }}
            >
                <ShoppingCart size={18} />
                Add to Cart
            </button>
        </div>
    );
};

export default ProductDesc;