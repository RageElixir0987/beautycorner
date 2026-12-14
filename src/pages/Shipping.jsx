import React from "react";
import { Truck, RotateCcw, PackageOpen, ShieldCheck } from "lucide-react";

const ShippingReturns = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-14 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-10 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Shipping &amp; Returns
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Everything you need to know about delivery, open-parcel inspection, and returns at Beauty Corner.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-3">
            <Truck className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">
                Standard Shipping Rate
              </h2>
              <p className="text-xs text-gray-600 mt-1">
                Flat Rs 130 shipping fee across orders with zero extra tax.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-3">
            <PackageOpen className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">
                Open Parcel Before Payment
              </h2>
              <p className="text-xs text-gray-600 mt-1">
                You may open and inspect your Cash on Delivery parcel before making payment.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">
                Returns &amp; Exchanges
              </h2>
              <p className="text-xs text-gray-600 mt-1">
                Unused, unopened items in original packaging can be raised for return or exchange promptly upon delivery.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">
                Customer Support
              </h2>
              <p className="text-xs text-gray-600 mt-1">
                Need help with an order? Email Support@Beautycorner.com or call +92 (335) 423-8242.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
          <section>
            <h3 className="font-semibold text-gray-900 text-base mb-1">
              Shipping &amp; Delivery
            </h3>
            <p>
              Orders are processed promptly and shipped with a standard Rs 130 delivery charge and no hidden tax. Cash on Delivery (COD) is available at checkout.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900 text-base mb-1">
              Returns &amp; Damaged Items
            </h3>
            <p>
              If you receive a damaged, defective, or incorrect item, contact our support team right away with your order ID so we can help resolve it quickly.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ShippingReturns;