import React from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import Breadcrums from '@/components/Breadcrums';
import ProductImg from '@/components/ProductImg';
import ProductDescription from '@/components/ProductDescription';
import ProductReviews from '@/components/ProductReviews';

const SingleProduct = () => {
    const { id } = useParams();
    const { products } = useSelector((store) => store.product);

    const product = Array.isArray(products)
        ? products.find((item) => item._id === id)
        : null;

    if (!product) {
        return (
            <div className="pt-28 py-10 max-w-7xl mx-auto px-4">
                <p className="text-gray-600">Loading product...</p>
            </div>
        );
    }

    return (
        <div className="pt-28 py-10 max-w-7xl mx-auto px-4">
            <Breadcrums product={product} />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <ProductImg images={product.productImg || []} />
                <ProductDescription product={product} />
            </div>
            <ProductReviews product={product} />
        </div>
    );
};

export default SingleProduct;