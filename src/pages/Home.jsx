import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Tag } from "lucide-react";
import Features from "@/components/Features";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { setCart, setProducts } from "@/redux/productSlice";

const FEATURED_LIMIT = 4;

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products } = useSelector((store) => store.product);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingDealId, setAddingDealId] = useState(null);

  const accessToken = localStorage.getItem("accessToken");
  const baseUrl = import.meta.env.VITE_URL || "https://beautycorner-1.onrender.com";

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const requests = [axios.get(`${baseUrl}/api/v1/deal`)];
        if (!Array.isArray(products) || products.length === 0) {
          requests.push(axios.get(`${baseUrl}/api/v1/product/getallproducts`));
        }

        const results = await Promise.all(requests);
        const dealsRes = results[0];
        if (dealsRes?.data?.success && Array.isArray(dealsRes.data.deals)) {
          setDeals(dealsRes.data.deals);
        }

        const productsRes = results[1];
        if (productsRes?.data?.success && Array.isArray(productsRes.data.products)) {
          dispatch(setProducts(productsRes.data.products));
        }
      } catch (error) {
        console.error("Error loading home data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, [baseUrl, dispatch]);

  const handleAddDealToCart = async (e, deal) => {
    e.stopPropagation();

    const linkedProductId = deal?.productId?._id || deal?.productId;
    if (!linkedProductId) {
      navigate("/products");
      return;
    }

    if (!accessToken) {
      toast.add({
        title: "Login Required",
        description: "Please log in to add items to your cart",
        type: "error",
      });
      navigate("/login");
      return;
    }

    setAddingDealId(deal._id);
    try {
      const res = await axios.post(
        `${baseUrl}/api/v1/cart/add`,
        { productId: linkedProductId },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (res.data?.success) {
        if (res.data.cart) {
          dispatch(setCart(res.data.cart));
        }
        toast.add({
          title: "Success",
          description: `${deal.productId?.productName || deal.title} added to Cart`,
          type: "success",
        });
      }
    } catch (error) {
      console.error("Add deal to cart error:", error);
      toast.add({
        title: "Failed",
        description: error.response?.data?.message || "Could not add deal to cart",
        type: "error",
      });
    } finally {
      setAddingDealId(null);
    }
  };

  const featuredProducts = Array.isArray(products)
    ? products.slice(0, FEATURED_LIMIT)
    : [];

  return (
    <div className="overflow-x-hidden pt-16 sm:pt-20">
      <Hero />

      {deals.length > 0 && (
        <section className="bg-purple-50/70 border-y border-purple-100 py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-3 sm:px-6">
            <div className="flex items-center gap-2.5 mb-5 sm:mb-6">
              <span className="p-2 rounded-lg bg-purple-600 text-white">
                <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                  Special Deals
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Limited-time offers created for you
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              {deals.map((deal) => {
                const imgUrl =
                  deal.bannerImg?.url ||
                  deal.productId?.productImg?.[0]?.url ||
                  "";
                const linkedProductId = deal.productId?._id || deal.productId;
                const targetPath = linkedProductId
                  ? `/products/${linkedProductId}`
                  : "/products";
                const isAdding = addingDealId === deal._id;

                return (
                  <div
                    key={deal._id}
                    onClick={() => navigate(targetPath)}
                    className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition overflow-hidden cursor-pointer flex flex-col min-w-0"
                  >
                    {imgUrl && (
                      <img
                        src={imgUrl}
                        alt={deal.title}
                        className="w-full h-32 sm:h-44 object-cover"
                      />
                    )}
                    <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <span className="text-[10px] sm:text-xs font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-700">
                            {deal.badgeText || "DEAL"}
                          </span>
                          {deal.discountPercent != null && (
                            <span className="text-[10px] sm:text-xs font-semibold text-green-700">
                              {deal.discountPercent}% OFF
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-sm sm:text-lg text-gray-900 mt-1.5 line-clamp-2">
                          {deal.title}
                        </h3>
                        {deal.description && (
                          <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">
                            {deal.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t">
                        {deal.dealPrice != null ? (
                          <span className="font-bold text-xs sm:text-base text-gray-900">
                            Rs {Number(deal.dealPrice).toLocaleString("en-IN")}
                          </span>
                        ) : (
                          <span className="text-[11px] sm:text-xs text-gray-500">
                            {linkedProductId ? "Linked Offer" : "All Products"}
                          </span>
                        )}

                        {linkedProductId ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isAdding}
                            onClick={(e) => handleAddDealToCart(e, deal)}
                            className="bg-gray-800 hover:bg-gray-900 text-white text-xs px-2.5 py-1.5 h-auto w-full sm:w-auto cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 mr-1 shrink-0" />
                            <span>{isAdding ? "Adding..." : "Add to Cart"}</span>
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate("/products");
                            }}
                            className="text-xs px-2.5 py-1.5 h-auto w-full sm:w-auto cursor-pointer"
                          >
                            Browse
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center justify-between gap-2 mb-5 sm:mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
              Featured Products
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
              Handpicked items from our collection
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate("/products")}
            className="shrink-0 cursor-pointer"
          >
            View All
          </Button>
        </div>

        {loading && featuredProducts.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6">
            {Array.from({ length: FEATURED_LIMIT }).map((_, idx) => (
              <ProductCard key={idx} loading={true} />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            No products available right now.
          </p>
        )}
      </section>

      <Features />
    </div>
  );
};

export default Home;