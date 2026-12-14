import React, { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "@/components/ui/toast";
import { setProducts } from "@/redux/productSlice";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

const emptyVariant = {
    color: "",
    size: "",
    price: "",
    discountedPrice: "",
    stock: ""
};

const UpdateProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { products = [] } = useSelector((store) => store.product);
    const accessToken = localStorage.getItem("accessToken");

    const [loading, setLoading] = useState(false);
    const [variants, setVariants] = useState([]);
    const [productData, setProductData] = useState({
        productName: "",
        productPrice: "",
        discountedPrice: "",
        productDescription: "",
        brand: "",
        category: "",
    });

    const [oldImages, setOldImages] = useState([]);
    const [newImages, setNewImages] = useState([]);

    useEffect(() => {
        const getProduct = async () => {
            try {
                let product = products.find((item) => item._id === id);

                if (!product) {
                    const res = await axios.get(
                        "https://beautycorner-1.onrender.com/api/v1/product/getallproducts"
                    );
                    product = res.data.products?.find((item) => item._id === id);
                }

                if (!product) {
                    toast.add({
                        title: "Failed",
                        description: "Product not found",
                        type: "error",
                    });
                    return;
                }

                setProductData({
                    productName: product.productName || "",
                    productPrice: product.productPrice ?? "",
                    discountedPrice:
                        product.discountedPrice !== undefined &&
                        product.discountedPrice !== null
                            ? String(product.discountedPrice)
                            : "",
                    productDescription: product.productDescription || "",
                    brand: product.brand || "",
                    category: product.category || "",
                });

                setVariants(
                    Array.isArray(product.variants)
                        ? product.variants.map((v) => ({
                              color: v.color || "",
                              size: v.size || "",
                              price:
                                  v.price !== undefined && v.price !== null
                                      ? String(v.price)
                                      : "",
                              discountedPrice:
                                  v.discountedPrice !== undefined &&
                                  v.discountedPrice !== null
                                      ? String(v.discountedPrice)
                                      : "",
                              stock:
                                  v.stock !== undefined && v.stock !== null
                                      ? String(v.stock)
                                      : "",
                          }))
                        : []
                );

                setOldImages(product.productImg || []);
            } catch (error) {
                console.log("Get Product Error:", error);
                toast.add({
                    title: "Failed",
                    description: "Unable to load product",
                    type: "error",
                });
            }
        };

        getProduct();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const addVariantRow = () => {
        setVariants((prev) => [...prev, { ...emptyVariant }]);
    };

    const updateVariantField = (index, field, value) => {
        setVariants((prev) =>
            prev.map((item, idx) =>
                idx === index ? { ...item, [field]: value } : item
            )
        );
    };

    const removeVariantRow = (index) => {
        setVariants((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleNewImages = (e) => {
        setNewImages(Array.from(e.target.files || []));
    };

    const removeOldImage = (publicId) => {
        setOldImages((prev) =>
            prev.filter((img) => img.public_id !== publicId)
        );
    };

    const submitHandler = async (e) => {
        e.preventDefault();

        if (!productData.productName.trim()) {
            toast.add({
                title: "Failed",
                description: "Please enter product name",
                type: "error",
            });
            return;
        }

        const regularPrice = Number(productData.productPrice);
        if (!productData.productPrice || Number.isNaN(regularPrice) || regularPrice <= 0) {
            toast.add({
                title: "Failed",
                description: "Please enter a valid price",
                type: "error",
            });
            return;
        }

        const trimmedDiscount = String(productData.discountedPrice).trim();
        let normalizedDiscount = "";

        if (trimmedDiscount !== "") {
            const salePrice = Number(trimmedDiscount);
            if (Number.isNaN(salePrice) || salePrice <= 0) {
                toast.add({
                    title: "Failed",
                    description: "Discounted price must be greater than 0",
                    type: "error",
                });
                return;
            }
            if (salePrice >= regularPrice) {
                toast.add({
                    title: "Failed",
                    description: "Discounted price must be less than regular price",
                    type: "error",
                });
                return;
            }
            normalizedDiscount = String(salePrice);
        }

        for (let i = 0; i < variants.length; i++) {
            const v = variants[i];
            if (!String(v.color).trim() || !String(v.size).trim()) {
                toast.add({
                    title: "Failed",
                    description: `Variant #${i + 1} requires both Color and Size`,
                    type: "error",
                });
                return;
            }
            const vBase = String(v.price).trim() !== "" ? Number(v.price) : regularPrice;
            if (
                String(v.discountedPrice).trim() !== "" &&
                Number(v.discountedPrice) >= vBase
            ) {
                toast.add({
                    title: "Failed",
                    description: `Variant #${i + 1} discounted price must be lower than its price`,
                    type: "error",
                });
                return;
            }
        }

        const formData = new FormData();
        formData.append("productName", productData.productName);
        formData.append("productPrice", productData.productPrice);
        formData.append("discountedPrice", normalizedDiscount);
        formData.append("variants", JSON.stringify(variants));
        formData.append("productDescription", productData.productDescription);
        formData.append("brand", productData.brand);
        formData.append("category", productData.category);

        formData.append(
            "existingImages",
            JSON.stringify(oldImages.map((img) => img.public_id))
        );

        newImages.forEach((img) => {
            formData.append("files", img);
        });

        try {
            setLoading(true);

            const res = await axios.put(
                `https://beautycorner-1.onrender.com/api/v1/product/update/${id}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            if (res.data.success) {
                const updatedProduct = res.data.product;
                const updatedProducts = products.map((item) =>
                    item._id === id ? updatedProduct : item
                );

                dispatch(setProducts(updatedProducts));

                toast.add({
                    title: "Success",
                    description: res.data.message || "Product updated successfully",
                    type: "success",
                });

                navigate("/dashboard/products");
            }
        } catch (error) {
            console.log("Update Product Error:", error);
            toast.add({
                title: "Failed",
                description:
                    error.response?.data?.message ||
                    "Failed to update product",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen px-6 pt-16 pb-10 bg-gray-300">
            <Card className="w-full max-w-5xl mx-auto mt-6">
                <CardHeader>
                    <CardTitle>Update Product</CardTitle>
                    <CardDescription>Edit your product details below.</CardDescription>
                </CardHeader>

                <form onSubmit={submitHandler}>
                    <CardContent className="grid gap-5">
                        <div className="grid gap-2">
                            <Label>Product Name</Label>
                            <Input
                                name="productName"
                                value={productData.productName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Price</Label>
                                <Input
                                    type="number"
                                    name="productPrice"
                                    value={productData.productPrice}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>Discounted Price (Optional)</Label>
                                <Input
                                    type="number"
                                    name="discountedPrice"
                                    value={productData.discountedPrice}
                                    onChange={handleChange}
                                    placeholder="Leave blank for no discount"
                                    min={1}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Brand</Label>
                                <Input
                                    name="brand"
                                    value={productData.brand}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>Category</Label>
                                <Input
                                    name="category"
                                    value={productData.category}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {/* Color & Size Variants Section */}
                        <div className="border rounded-lg p-4 space-y-3 bg-gray-50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Label className="text-base font-semibold">
                                        Color & Size Variants
                                    </Label>
                                    <p className="text-xs text-gray-500">
                                        Manage colors, sizes, and optional per-variant pricing/stock.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addVariantRow}
                                >
                                    <Plus className="w-4 h-4 mr-1" />
                                    Add Variant
                                </Button>
                            </div>

                            {variants.map((variant, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-2 md:grid-cols-6 gap-2 items-end border-t pt-3"
                                >
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Color</Label>
                                        <Input
                                            placeholder="Black"
                                            value={variant.color}
                                            onChange={(e) =>
                                                updateVariantField(index, "color", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Size</Label>
                                        <Input
                                            placeholder="M"
                                            value={variant.size}
                                            onChange={(e) =>
                                                updateVariantField(index, "size", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Price (Opt.)</Label>
                                        <Input
                                            type="number"
                                            placeholder="Base"
                                            value={variant.price}
                                            onChange={(e) =>
                                                updateVariantField(index, "price", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Sale (Opt.)</Label>
                                        <Input
                                            type="number"
                                            placeholder="Discount"
                                            value={variant.discountedPrice}
                                            onChange={(e) =>
                                                updateVariantField(index, "discountedPrice", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Stock</Label>
                                        <Input
                                            type="number"
                                            placeholder="0"
                                            min={0}
                                            value={variant.stock}
                                            onChange={(e) =>
                                                updateVariantField(index, "stock", e.target.value)
                                            }
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeVariantRow(index)}
                                        className="text-red-500"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>

                        <div className="grid gap-2">
                            <Label>Description</Label>
                            <Textarea
                                name="productDescription"
                                value={productData.productDescription}
                                onChange={handleChange}
                                placeholder="Enter product description"
                                required
                            />
                        </div>

                        <div className="grid gap-3">
                            <Label>Existing Product Images</Label>
                            <div className="flex flex-wrap gap-4">
                                {oldImages.map((img) => (
                                    <div key={img.public_id} className="relative">
                                        <img
                                            src={img.url}
                                            alt="Product"
                                            className="w-24 h-24 object-cover rounded-lg border"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeOldImage(img.public_id)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Add New Images</Label>
                            <Input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleNewImages}
                            />
                        </div>

                        {newImages.length > 0 && (
                            <p className="text-sm text-gray-600">
                                {newImages.length} new image(s) selected
                            </p>
                        )}
                    </CardContent>

                    <CardFooter className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/dashboard/products")}
                        >
                            Cancel
                        </Button>

                        <Button
                            disabled={loading}
                            type="submit"
                            className="bg-gray-700 hover:bg-gray-800"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="animate-spin" />
                                    Updating...
                                </span>
                            ) : (
                                "Update Product"
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default UpdateProduct;