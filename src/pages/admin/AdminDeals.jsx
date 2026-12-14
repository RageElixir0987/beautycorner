import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { setProducts } from "@/redux/productSlice";
import { Loader2, Plus, Tag, Trash2 } from "lucide-react";

const AdminDeals = () => {
  const dispatch = useDispatch();
  const { products = [] } = useSelector((store) => store.product);
  const accessToken = localStorage.getItem("accessToken");
  const baseUrl = import.meta.env.VITE_URL || "https://beautycorner-1.onrender.com";

  const [deals, setDeals] = useState([]);
  const [loadingDeals, setLoadingDeals] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [dealForm, setDealForm] = useState({
    title: "",
    description: "",
    badgeText: "HOT DEAL",
    discountPercent: "",
    dealPrice: "",
    productId: "",
    isActive: true,
  });
  const [bannerFile, setBannerFile] = useState(null);

  const loadDealsAndProducts = async () => {
    setLoadingDeals(true);
    try {
      const [dealsRes, productsRes] = await Promise.all([
        axios.get(`${baseUrl}/api/v1/deal?all=true`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
        axios.get(`${baseUrl}/api/v1/product/getallproducts`),
      ]);

      if (dealsRes.data?.success) {
        setDeals(Array.isArray(dealsRes.data.deals) ? dealsRes.data.deals : []);
      }
      if (productsRes.data?.success && Array.isArray(productsRes.data.products)) {
        dispatch(setProducts(productsRes.data.products));
      }
    } catch (error) {
      console.error("Failed to load deals:", error);
    } finally {
      setLoadingDeals(false);
    }
  };

  useEffect(() => {
    loadDealsAndProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setDealForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCreateDeal = async (e) => {
    e.preventDefault();

    if (!dealForm.title.trim()) {
      toast.add({
        title: "Missing Title",
        description: "Please enter a deal title",
        type: "error",
      });
      return;
    }

    const formData = new FormData();
    formData.append("title", dealForm.title);
    formData.append("description", dealForm.description);
    formData.append("badgeText", dealForm.badgeText || "HOT DEAL");
    if (dealForm.discountPercent !== "") {
      formData.append("discountPercent", dealForm.discountPercent);
    }
    if (dealForm.dealPrice !== "") {
      formData.append("dealPrice", dealForm.dealPrice);
    }
    if (dealForm.productId) {
      formData.append("productId", dealForm.productId);
    }
    formData.append("isActive", String(dealForm.isActive));
    if (bannerFile) {
      formData.append("file", bannerFile);
    }

    setSubmitting(true);
    try {
      const res = await axios.post(`${baseUrl}/api/v1/deal/create`, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (res.data?.success && res.data.deal) {
        setDeals((prev) => [res.data.deal, ...prev]);
        setDealForm({
          title: "",
          description: "",
          badgeText: "HOT DEAL",
          discountPercent: "",
          dealPrice: "",
          productId: "",
          isActive: true,
        });
        setBannerFile(null);
        toast.add({
          title: "Deal Created",
          description: res.data.message || "Your deal is live!",
          type: "success",
        });
      }
    } catch (error) {
      console.error("Create deal error:", error);
      toast.add({
        title: "Error",
        description: error.response?.data?.message || "Failed to create deal",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleDeal = async (dealId) => {
    try {
      const res = await axios.put(
        `${baseUrl}/api/v1/deal/${dealId}/toggle`,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (res.data?.success && res.data.deal) {
        setDeals((prev) =>
          prev.map((d) => (d._id === dealId ? res.data.deal : d))
        );
      }
    } catch (error) {
      console.error("Toggle deal error:", error);
    }
  };

  const handleDeleteDeal = async (dealId) => {
    try {
      const res = await axios.delete(`${baseUrl}/api/v1/deal/${dealId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data?.success) {
        setDeals((prev) => prev.filter((d) => d._id !== dealId));
        toast.add({
          title: "Deleted",
          description: "Deal removed",
          type: "success",
        });
      }
    } catch (error) {
      console.error("Delete deal error:", error);
    }
  };

  return (
    <div className="md:pl-[320px] pt-20 pb-14 px-4 md:pr-8 min-h-screen bg-gray-100 space-y-8 overflow-x-hidden">
      <Card className="max-w-4xl w-full min-w-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5 shrink-0" />
            Create a Deal
          </CardTitle>
          <CardDescription>
            Build custom deals to highlight on your storefront
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleCreateDeal} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2 min-w-0">
                <Label htmlFor="title">Deal Title</Label>
                <Input
                  id="title"
                  name="title"
                  value={dealForm.title}
                  onChange={handleChange}
                  placeholder="Ex: Weekend Skincare Bundle"
                  className="w-full min-w-0"
                />
              </div>

              <div className="grid gap-2 min-w-0">
                <Label htmlFor="badgeText">Badge Label</Label>
                <Input
                  id="badgeText"
                  name="badgeText"
                  value={dealForm.badgeText}
                  onChange={handleChange}
                  placeholder="Ex: FLASH DEAL"
                  className="w-full min-w-0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="grid gap-2 min-w-0">
                <Label htmlFor="discountPercent">Discount % (Optional)</Label>
                <Input
                  id="discountPercent"
                  name="discountPercent"
                  type="number"
                  min={1}
                  max={99}
                  value={dealForm.discountPercent}
                  onChange={handleChange}
                  placeholder="Ex: 20"
                  className="w-full min-w-0"
                />
              </div>

              <div className="grid gap-2 min-w-0">
                <Label htmlFor="dealPrice">Deal Price Rs (Optional)</Label>
                <Input
                  id="dealPrice"
                  name="dealPrice"
                  type="number"
                  min={1}
                  value={dealForm.dealPrice}
                  onChange={handleChange}
                  placeholder="Ex: 899"
                  className="w-full min-w-0"
                />
              </div>

              <div className="grid gap-2 min-w-0">
                <Label htmlFor="productId">Linked Product (Optional)</Label>
                <select
                  id="productId"
                  name="productId"
                  value={dealForm.productId}
                  onChange={handleChange}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white w-full min-w-0 truncate"
                >
                  <option value="">-- General Deal --</option>
                  {products.map((prod) => (
                    <option key={prod._id} value={prod._id}>
                      {prod.productName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-2 min-w-0">
              <Label htmlFor="description">Deal Description</Label>
              <Textarea
                id="description"
                name="description"
                value={dealForm.description}
                onChange={handleChange}
                placeholder="Describe the offer..."
                className="w-full min-w-0"
              />
            </div>

            <div className="grid gap-2 min-w-0">
              <Label htmlFor="bannerImg">Deal Banner Image (Optional)</Label>
              <Input
                id="bannerImg"
                type="file"
                accept="image/*"
                onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                className="w-full min-w-0"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={dealForm.isActive}
                onChange={handleChange}
              />
              <span>Active (show on storefront)</span>
            </label>

            <Button
              type="submit"
              disabled={submitting}
              className="bg-gray-800 hover:bg-gray-900 cursor-pointer"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving Deal...
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  Create Deal
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="max-w-4xl space-y-4 min-w-0">
        <h2 className="text-xl font-bold text-gray-800">Created Deals</h2>

        {loadingDeals ? (
          <p className="text-gray-500 text-sm">Loading deals...</p>
        ) : deals.length === 0 ? (
          <p className="text-gray-500 text-sm">No deals created yet.</p>
        ) : (
          <div className="space-y-3">
            {deals.map((deal) => {
              const imgUrl =
                deal.bannerImg?.url || deal.productId?.productImg?.[0]?.url || "";

              return (
                <Card key={deal._id} className="p-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4 min-w-0">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt={deal.title}
                          className="w-16 h-16 rounded object-cover border shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-900">
                            {deal.title}
                          </span>
                          <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-semibold">
                            {deal.badgeText || "DEAL"}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-medium ${
                              deal.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {deal.isActive ? "Active" : "Paused"}
                          </span>
                        </div>

                        {deal.description && (
                          <p className="text-sm text-gray-600 mt-0.5">
                            {deal.description}
                          </p>
                        )}

                        <div className="text-xs text-gray-500 mt-1 flex gap-3 flex-wrap">
                          {deal.discountPercent != null && (
                            <span>{deal.discountPercent}% OFF</span>
                          )}
                          {deal.dealPrice != null && (
                            <span>Deal Price: Rs {deal.dealPrice}</span>
                          )}
                          {deal.productId?.productName && (
                            <span>Product: {deal.productId.productName}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleDeal(deal._id)}
                        className="cursor-pointer"
                      >
                        {deal.isActive ? "Pause" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteDeal(deal._id)}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDeals;