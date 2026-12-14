import React from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const OrderSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] w-full bg-[#f8f9fa] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full flex flex-col items-center text-center">
        {/* Circular Icon Badge */}
        <div className="w-20 h-20 rounded-full bg-[#eef0f3] flex items-center justify-center mb-6">
          <CheckCircle2 className="w-9 h-9 text-[#3f4652]" strokeWidth={2} />
        </div>

        {/* Heading & Subtext */}
        <h1 className="text-2xl font-bold text-[#111827] mb-2">
          Order Placed Successfully
        </h1>
        <p className="text-sm text-[#6b7280] mb-7 max-w-sm">
          Thank you for shopping with us. Your Cash on Delivery order is being
          prepared and will be delivered soon.
        </p>

        {/* Two Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            onClick={() => navigate("/")}
            className="bg-[#3f4652] hover:bg-[#2f3540] text-white px-5 py-2.5 rounded-md font-medium"
          >
            Go to Homepage
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/Products")}
            className="border-[#d1d5db] bg-white hover:bg-gray-50 text-[#374151] px-5 py-2.5 rounded-md font-medium"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;