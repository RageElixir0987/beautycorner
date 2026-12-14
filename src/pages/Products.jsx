import React, { useState, useEffect } from 'react';
import FilterSidebar from '@/components/FilterSidebar';
import { Search, X } from 'lucide-react';

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from '@/components/ui/toast';
import ProductCard from '@/components/ProductCard';
import axios from 'axios';

import { useDispatch, useSelector } from 'react-redux';
import { setProducts } from '@/redux/productSlice';

const Products = () => {
    const { products } = useSelector(store => store.product);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [brand, setBrand] = useState("All");
    const [priceRange, setPriceRange] = useState([0, 9999]);
    const [sortOrder, setSortOrder] = useState('');
    const dispatch = useDispatch();

    const getAllProducts = async () => {
        try {
            setLoading(true);

            const res = await axios.get(
                'https://beautycorner-1.onrender.com/api/v1/product/getallproducts'
            );

            if (res.data.success) {
                setAllProducts(
                    Array.isArray(res.data.products)
                        ? res.data.products
                        : []
                );
                dispatch(setProducts(res.data.products));
            }
        } catch (error) {
            console.log("Products Error:", error);
            toast.error(
                error.response?.data?.message || "Failed to fetch products"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (allProducts.length === 0) return;

        let filtered = [...allProducts];

        if (search.trim() !== "") {
            const query = search.toLowerCase();
            filtered = filtered.filter(
                p =>
                    p.productName?.toLowerCase().includes(query) ||
                    p.brand?.toLowerCase().includes(query) ||
                    p.category?.toLowerCase().includes(query)
            );
        }

        if (category !== "All") {
            filtered = filtered.filter(p => p.category === category);
        }
        if (brand !== "All") {
            filtered = filtered.filter(p => p.brand === brand);
        }
        filtered = filtered.filter(
            p => p.productPrice >= priceRange[0] && p.productPrice <= priceRange[1]
        );

        if (sortOrder === "Low to High") {
            filtered.sort((a, b) => a.productPrice - b.productPrice);
        } else if (sortOrder === "High to Low") {
            filtered.sort((a, b) => b.productPrice - a.productPrice);
        }

        dispatch(setProducts(filtered));
    }, [search, category, brand, sortOrder, priceRange, allProducts, dispatch]);

    useEffect(() => {
        getAllProducts();
    }, []);

    return (
        <div className='pt-20 sm:pt-24 pb-12 overflow-x-hidden'>
            <div className='max-w-7xl mx-auto px-3 sm:px-6 flex flex-col lg:flex-row items-start gap-5 lg:gap-7'>

                {/* Sidebar */}
                <aside className='w-full lg:w-64 shrink-0 min-w-0'>
                    <FilterSidebar
                        search={search}
                        setSearch={setSearch}
                        brand={brand}
                        setBrand={setBrand}
                        category={category}
                        setCategory={setCategory}
                        allProducts={allProducts}
                        priceRange={priceRange}
                        setPriceRange={setPriceRange}
                    />
                </aside>

                {/* Main Products Section */}
                <div className='flex flex-col flex-1 min-w-0 w-full'>

                    {/* Search Bar & Sort Controls */}
                    <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4'>
                        <div className='relative flex-1 max-w-md'>
                            <Search className='w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none' />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search products, brands, or categories..."
                                className='w-full pl-9 pr-9 py-2 text-sm bg-white border border-gray-200 rounded-md shadow-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                    className='text-gray-400 hover:text-gray-600 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer'
                                >
                                    <X className='w-4 h-4' />
                                </button>
                            )}
                        </div>

                        <Select onValueChange={(value) => setSortOrder(value)}>
                            <SelectTrigger className="w-full sm:w-[200px] bg-white">
                                <SelectValue placeholder="Sort by Price" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="Low to High">
                                        Price: Low to High
                                    </SelectItem>

                                    <SelectItem value="High to Low">
                                        Price: High to Low
                                    </SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Products Grid */}
                    <div className='grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6'>
                        {loading ? (
                            Array.from({ length: 8 }).map((_, index) => (
                                <ProductCard
                                    key={index}
                                    loading={true}
                                />
                            ))
                        ) : products.length > 0 ? (
                            products.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                    loading={false}
                                />
                            ))
                        ) : (
                            <p className="text-gray-500 col-span-full text-center py-8">
                                No products found.
                            </p>
                        )}
                    </div>

                </div>

            </div>
        </div>
    );
};

export default Products;
