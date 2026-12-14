import React, { useState, useEffect } from 'react';
import FilterSidebar from '@/components/FilterSidebar';
import { Search, X, SlidersHorizontal, RotateCcw } from 'lucide-react';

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
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
    const dispatch = useDispatch();

    // Extract unique categories & brands for the mobile filter panel
    const categories = ["All", ...new Set(allProducts.map(p => p.category).filter(Boolean))];
    const brands = ["All", ...new Set(allProducts.map(p => p.brand).filter(Boolean))];

    const resetFilters = () => {
        setSearch("");
        setCategory("All");
        setBrand("All");
        setPriceRange([0, 9999]);
        setSortOrder("");
    };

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

                {/* Desktop Sidebar */}
                <aside className='hidden lg:block w-64 shrink-0 min-w-0'>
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

                    {/* Search Bar, Mobile Filter Toggle & Sort Controls */}
                    <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 mb-4 w-full'>
                        {/* Search Input */}
                        <div className='relative w-full sm:flex-1 sm:max-w-md'>
                            <Search className='w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none' />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search products, brands, or categories..."
                                className='w-full pl-9 pr-9 py-2 text-sm bg-white text-gray-900 border border-gray-300 rounded-md shadow-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent'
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

                        {/* Mobile Filter Button + Sort Dropdown Row */}
                        <div className='flex items-center gap-2 w-full sm:w-auto'>
                            <button
                                type="button"
                                onClick={() => setMobileFilterOpen(prev => !prev)}
                                className='lg:hidden flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium bg-white text-gray-800 border border-gray-300 rounded-md shadow-xs hover:bg-gray-50 flex-1 sm:flex-initial cursor-pointer'
                            >
                                <SlidersHorizontal className='w-4 h-4' />
                                <span>{mobileFilterOpen ? "Hide Filters" : "Filters"}</span>
                            </button>

                            <Select value={sortOrder} onValueChange={(value) => setSortOrder(value)}>
                                <SelectTrigger className="flex-1 sm:w-[200px] bg-white">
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
                    </div>

                    {/* Collapsible Mobile Filter Panel */}
                    {mobileFilterOpen && (
                        <div className='lg:hidden bg-white border border-gray-200 rounded-lg p-4 mb-4 shadow-sm space-y-4'>
                            <div className='flex items-center justify-between border-b pb-2'>
                                <h3 className='font-semibold text-sm text-gray-900'>Filter Products</h3>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className='inline-flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800 font-medium cursor-pointer'
                                >
                                    <RotateCcw className='w-3.5 h-3.5' />
                                    Reset
                                </button>
                            </div>

                            {/* Category */}
                            <div>
                                <label className='block text-xs font-semibold text-gray-700 mb-1.5'>
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className='w-full px-3 py-2 text-sm bg-white text-gray-900 border border-gray-300 rounded-md'
                                >
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Brand */}
                            <div>
                                <label className='block text-xs font-semibold text-gray-700 mb-1.5'>
                                    Brand
                                </label>
                                <select
                                    value={brand}
                                    onChange={(e) => setBrand(e.target.value)}
                                    className='w-full px-3 py-2 text-sm bg-white text-gray-900 border border-gray-300 rounded-md'
                                >
                                    {brands.map((b) => (
                                        <option key={b} value={b}>
                                            {b}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Price Range */}
                            <div>
                                <div className='flex justify-between text-xs font-semibold text-gray-700 mb-1.5'>
                                    <span>Max Price</span>
                                    <span>Rs. {priceRange[1]}</span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={9999}
                                    step={50}
                                    value={priceRange[1]}
                                    onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                                    className='w-full accent-purple-600'
                                />
                            </div>
                        </div>
                    )}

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
