import React, { useEffect, useMemo, useRef } from "react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { X } from "lucide-react";

const ImageUpload = ({ productData, setProductData }) => {

    const fileInputRef = useRef(null);

    const productImages = productData?.productImg || [];

    // Handle image selection
    const handleFiles = (e) => {

        const files = Array.from(e.target.files || []);

        if (files.length) {
            setProductData((prev) => ({
                ...prev,
                productImg: [
                    ...(prev.productImg || []),
                    ...files,
                ],
            }));
        }

        e.target.value = "";
    };

    // Remove selected image
    const handleRemove = (index) => {

        setProductData((prev) => ({
            ...prev,
            productImg: (prev.productImg || []).filter(
                (_, i) => i !== index
            ),
        }));
    };

    // Generate image previews
    const previews = useMemo(() => {

        return productImages.map((file) => {

            if (
                typeof File !== "undefined" &&
                file instanceof File
            ) {
                return {
                    preview: URL.createObjectURL(file),
                    isBlob: true,
                };
            }

            if (typeof file === "string") {
                return {
                    preview: file,
                    isBlob: false,
                };
            }

            if (file?.url) {
                return {
                    preview: file.url,
                    isBlob: false,
                };
            }

            return {
                preview: null,
                isBlob: false,
            };
        });

    }, [productImages]);

    // Clean up image previews
    useEffect(() => {

        return () => {

            previews.forEach((item) => {

                if (item.isBlob && item.preview) {
                    URL.revokeObjectURL(item.preview);
                }

            });

        };

    }, [previews]);

    return (

        <div className="relative z-20 pointer-events-auto grid gap-3">

            <Label htmlFor="product-image-upload">
                Product Images
            </Label>

            {/* File Input */}
            <Input
                ref={fileInputRef}
                type="file"
                id="product-image-upload"
                className="sr-only"
                accept="image/*"
                multiple
                onChange={handleFiles}
            />

            {/* Upload Button */}
            <Button
                type="button"
                variant="outline"
                className="w-full cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
            >
                Upload Images
            </Button>

            {/* Image Preview */}
            {previews.length > 0 && (

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-3">

                    {previews.map((item, index) => {

                        if (!item.preview) return null;

                        return (

                            <Card
                                key={`${index}-${item.preview}`}
                                className="relative group overflow-hidden"
                            >

                                <CardContent className="p-2">

                                    <img
                                        src={item.preview}
                                        alt={`Product ${index + 1}`}
                                        className="w-full h-32 object-cover rounded-md"
                                    />

                                    {/* Remove Image Button */}
                                    <button
                                        type="button"
                                        onClick={() => handleRemove(index)}
                                        aria-label={`Remove image ${index + 1}`}
                                        className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                                    >
                                        <X size={14} />
                                    </button>

                                </CardContent>

                            </Card>

                        );

                    })}

                </div>

            )}

        </div>

    );
};

export default ImageUpload;