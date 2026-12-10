import { Product } from "../models/productModel.js";
import cloudinary from "../utils/cloudinary.js";
import getdataUri from "../utils/dataUri.js";

const parseAndValidateVariants = (rawVariants, fallbackPrice) => {
    if (rawVariants === undefined) return { variants: undefined, error: null };

    let parsed = rawVariants;
    if (typeof rawVariants === "string") {
        if (!rawVariants.trim()) return { variants: [], error: null };
        try {
            parsed = JSON.parse(rawVariants);
        } catch {
            return { variants: null, error: "Invalid variants format" };
        }
    }

    if (!Array.isArray(parsed)) {
        return { variants: null, error: "Variants must be an array" };
    }

    const cleanedVariants = [];
    for (const v of parsed) {
        const color = String(v?.color || "").trim();
        const size = String(v?.size || "").trim();

        if (!color || !size) {
            return {
                variants: null,
                error: "Each variant must have both color and size"
            };
        }

        const basePrice =
            v?.price !== undefined && v?.price !== null && v?.price !== ""
                ? Number(v.price)
                : Number(fallbackPrice);

        if (Number.isNaN(basePrice) || basePrice <= 0) {
            return {
                variants: null,
                error: `Invalid price for variant (${color} / ${size})`
            };
        }

        let variantDiscount = null;
        if (
            v?.discountedPrice !== undefined &&
            v?.discountedPrice !== null &&
            v?.discountedPrice !== ""
        ) {
            const sale = Number(v.discountedPrice);
            if (Number.isNaN(sale) || sale <= 0) {
                return {
                    variants: null,
                    error: `Discounted price must be greater than 0 for (${color} / ${size})`
                };
            }
            if (sale >= basePrice) {
                return {
                    variants: null,
                    error: `Discounted price must be less than price for (${color} / ${size})`
                };
            }
            variantDiscount = sale;
        }

        const stock =
            v?.stock !== undefined && v?.stock !== null && v?.stock !== ""
                ? Math.max(0, Number(v.stock))
                : 0;

        cleanedVariants.push({
            color,
            size,
            price:
                v?.price !== undefined && v?.price !== null && v?.price !== ""
                    ? Number(v.price)
                    : null,
            discountedPrice: variantDiscount,
            stock: Number.isNaN(stock) ? 0 : stock,
        });
    }

    return { variants: cleanedVariants, error: null };
};

export const addProduct = async (req, res) => {
    try {
        const {
            productName,
            productDescription,
            productPrice,
            discountedPrice,
            variants,
            category,
            brand
        } = req.body;
        const userId = req.id;

        if (!productName || !productDescription || !productPrice || !category || !brand) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const { variants: parsedVariants, error: variantError } =
            parseAndValidateVariants(variants, productPrice);

        if (variantError) {
            return res.status(400).json({
                success: false,
                message: variantError
            });
        }

        const parsedDiscount =
            discountedPrice !== undefined && discountedPrice !== ""
                ? Number(discountedPrice)
                : null;

        let productImg = [];
        if (req.files && req.files.length > 0) {
            for (let file of req.files) {
                const fileuri = getdataUri(file);
                const result = await cloudinary.uploader.upload(fileuri, {
                    folder: "mern_products"
                });
                productImg.push({
                    url: result.secure_url,
                    public_id: result.public_id
                });
            }
        }

        const newProduct = await Product.create({
            userId,
            productName,
            productDescription,
            productPrice,
            discountedPrice: parsedDiscount,
            variants: parsedVariants || [],
            category,
            brand,
            productImg,
        });

        return res.status(200).json({
            success: true,
            message: "Product added successfully",
            product: newProduct
        });

    } catch (error) {
        console.log("========== UPLOAD ERROR ==========");
        console.log("Message:", error.message);
        console.log("HTTP Code:", error.http_code);
        console.log("Cloudinary Error:", error.error);
        console.log("Full Error:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

        return res.status(500).json({
            success: false,
            message: error.message,
            cloudinaryError: error.error?.message || error.message,
            statusCode: error.http_code
        });
    }
};

export const getAllProduct = async (_, res) => {
    try {
        const products = await Product.find();

        if (!products) {
            return res.status(404).json({
                success: false,
                message: "No products available",
                products: []
            });
        }

        return res.status(200).json({
            success: true,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (product.productImg && product.productImg.length > 0) {
            for (let img of product.productImg) {
                await cloudinary.uploader.destroy(img.public_id);
            }
        }

        await Product.findByIdAndDelete(productId);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { productId } = req.params;

        const {
            productName,
            productDescription,
            productPrice,
            discountedPrice,
            variants,
            category,
            brand,
            existingImages
        } = req.body;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const effectiveBasePrice = productPrice || product.productPrice;
        const { variants: parsedVariants, error: variantError } =
            parseAndValidateVariants(variants, effectiveBasePrice);

        if (variantError) {
            return res.status(400).json({
                success: false,
                message: variantError
            });
        }

        let updatedImages = [];

        if (existingImages) {
            const keepIds = JSON.parse(existingImages);

            updatedImages = product.productImg.filter((img) =>
                keepIds.includes(img.public_id)
            );

            const removedImages = product.productImg.filter(
                (img) => !keepIds.includes(img.public_id)
            );

            for (let img of removedImages) {
                await cloudinary.uploader.destroy(img.public_id);
            }
        } else {
            updatedImages = product.productImg;
        }

        if (req.files && req.files.length > 0) {
            for (let file of req.files) {
                const fileuri = getdataUri(file);
                const result = await cloudinary.uploader.upload(fileuri, {
                    folder: "mern_products"
                });

                updatedImages.push({
                    url: result.secure_url,
                    public_id: result.public_id
                });
            }
        }

        product.productName = productName || product.productName;
        product.productDescription = productDescription || product.productDescription;
        product.productPrice = productPrice || product.productPrice;
        if (discountedPrice !== undefined) {
            product.discountedPrice =
                discountedPrice === "" ? null : Number(discountedPrice);
        }
        if (parsedVariants !== undefined) {
            product.variants = parsedVariants;
        }
        product.category = category || product.category;
        product.brand = brand || product.brand;
        product.productImg = updatedImages;

        await product.save();

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};