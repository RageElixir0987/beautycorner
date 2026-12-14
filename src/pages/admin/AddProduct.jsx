import React, { useState } from "react";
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
import ImageUpload from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "@/components/ui/toast";
import { setProducts } from "@/redux/productSlice";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

const BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_URL ||
  "https://beautycorner-1.onrender.com";

const emptyVariant = {
  color: "",
  size: "",
  price: "",
  discountedPrice: "",
  stock: "",
};

const AddProduct = () => {
  const accessToken = localStorage.getItem("accessToken");
  const dispatch = useDispatch();
  const { products = [] } = useSelector((store) => store.product);

  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState([]);
  const [productData, setProductData] = useState({
    productName: "",
    productPrice: 0,
    discountedPrice: "",
    productDescription: "",
    productImg: [],
    brand: "",
    category: "",
  });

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

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!productData.productName.trim()) {
      toast.add({
        title: "Failed",
        description: "Please Enter Product Name",
        type: "error",
      });
      return;
    }

    const regularPrice = Number(productData.productPrice);
    if (
      !productData.productPrice ||
      Number.isNaN(regularPrice) ||
      regularPrice <= 0
    ) {
      toast.add({
        title: "Failed",
        description: "Please Enter a Valid Product Price",
        type: "error",
      });
      return;
    }

    if (
      productData.discountedPrice !== "" &&
      Number(productData.discountedPrice) < 0
    ) {
      toast.add({
        title: "Failed",
        description: "Discounted price cannot be negative",
        type: "error",
      });
      return;
    }

    if (
      productData.discountedPrice !== "" &&
      Number(productData.discountedPrice) >= regularPrice
    ) {
      toast.add({
        title: "Failed",
        description: "Discounted price must be lower than regular price",
        type: "error",
      });
      return;
    }

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v.color.trim() || !v.size.trim()) {
        toast.add({
          title: "Failed",
          description: `Variant #${i + 1} requires both Color and Size`,
          type: "error",
        });
        return;
      }
      const vBase = v.price !== "" ? Number(v.price) : regularPrice;
      if (v.discountedPrice !== "" && Number(v.discountedPrice) >= vBase) {
        toast.add({
          title: "Failed",
          description: `Variant #${i + 1} discounted price must be lower than its price`,
          type: "error",
        });
        return;
      }
    }

    if (!productData.productDescription.trim()) {
      toast.add({
        title: "Failed",
        description: "Please Enter Product Description",
        type: "error",
      });
      return;
    }

    if (!productData.brand.trim()) {
      toast.add({
        title: "Failed",
        description: "Please Enter Product Brand",
        type: "error",
      });
      return;
    }

    if (!productData.category.trim()) {
      toast.add({
        title: "Failed",
        description: "Please Enter Product Category",
        type: "error",
      });
      return;
    }

    if (!productData.productImg || productData.productImg.length === 0) {
      toast.add({
        title: "Failed",
        description: "Please Select Atleast One Image",
        type: "error",
      });
      return;
    }

    const normalizedVariants = variants.map((v) => ({
      color: v.color.trim(),
      size: v.size.trim(),
      price: v.price === "" ? null : Number(v.price),
      discountedPrice:
        v.discountedPrice === "" ? null : Number(v.discountedPrice),
      stock: v.stock === "" ? 0 : Number(v.stock),
    }));

    const formData = new FormData();
    formData.append("productName", productData.productName);
    formData.append("productPrice", productData.productPrice);
    if (productData.discountedPrice !== "") {
      formData.append("discountedPrice", productData.discountedPrice);
    }
    formData.append("variants", JSON.stringify(normalizedVariants));
    formData.append("productDescription", productData.productDescription);
    formData.append("category", productData.category);
    formData.append("brand", productData.brand);

    productData.productImg.forEach((img) => {
      formData.append("files", img);
    });

    try {
      setLoading(true);

      const res = await axios.post(`${BASE_URL}/api/v1/product/add`, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (res.data.success) {
        dispatch(setProducts([...(products || []), res.data.product]));

        toast.add({
          title: "Success",
          description: res.data.message || "Product Added Successfully!",
          type: "success",
        });

        setProductData({
          productName: "",
          productPrice: 0,
          discountedPrice: "",
          productDescription: "",
          productImg: [],
          brand: "",
          category: "",
        });
        setVariants([]);
      } else {
        toast.add({
          title: "Failed",
          description: res.data.message || "Failed to Add Product",
          type: "error",
        });
      }
    } catch (error) {
      console.log("Add Product Error:", error.response?.data || error);
      toast.add({
        title: "Failed",
        description:
          error.response?.data?.message ||
          "Something went wrong while adding the product",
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
          <CardTitle>Add Product</CardTitle>
          <CardDescription>Enter Product details below</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="productName">Product Name</Label>
              <Input
                id="productName"
                type="text"
                name="productName"
                value={productData.productName}
                onChange={handleChange}
                placeholder="Ex-T-Shirt"
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="productPrice">Price</Label>
                <Input
                  id="productPrice"
                  type="number"
                  name="productPrice"
                  value={productData.productPrice}
                  onChange={handleChange}
                  placeholder="Enter price"
                  className="w-full"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="discountedPrice">
                  Discounted Price (Optional)
                </Label>
                <Input
                  id="discountedPrice"
                  type="number"
                  name="discountedPrice"
                  value={productData.discountedPrice}
                  onChange={handleChange}
                  placeholder="Leave blank if no discount"
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="brand">Brand</Label>
                <Input
                  id="brand"
                  type="text"
                  name="brand"
                  value={productData.brand}
                  onChange={handleChange}
                  placeholder="Ex-Outfitters"
                  className="w-full"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  type="text"
                  name="category"
                  value={productData.category}
                  onChange={handleChange}
                  placeholder="Ex-Apparel"
                  className="w-full"
                />
              </div>
            </div>

            {/* Color & Size Variants Section */}
            <div className="border rounded-lg p-4 space-y-3 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-semibold">
                    Color & Size Variants (Optional)
                  </Label>
                  <p className="text-xs text-gray-500">
                    Add combinations like Black + M, White + L. Leave price blank
                    to use base price.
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
                        updateVariantField(
                          index,
                          "discountedPrice",
                          e.target.value
                        )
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
              <Label htmlFor="productDescription">Description</Label>
              <Textarea
                id="productDescription"
                name="productDescription"
                value={productData.productDescription}
                onChange={handleChange}
                placeholder="Enter brief description of product"
              />
            </div>

            <ImageUpload
              productData={productData}
              setProductData={setProductData}
            />
          </div>

          <CardFooter className="flex-col gap-2 px-0 pt-6">
            <Button
              disabled={loading}
              onClick={submitHandler}
              className="w-full bg-gray-700 cursor-pointer"
              type="submit"
            >
              {loading ? (
                <span className="flex gap-1 items-center">
                  <Loader2 className="animate-spin" />
                  Please Wait
                </span>
              ) : (
                "Add Product"
              )}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProduct;