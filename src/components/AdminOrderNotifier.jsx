import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";
import { Bell, BellOff, X } from "lucide-react";
import { toast } from "@/components/ui/toast";

const SOCKET_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_URL ||
  "https://beautycorner-1.onrender.com";

const AdminOrderNotifier = () => {
  const { user } = useSelector((store) => store.user);
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";

  const [permission, setPermission] = useState(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "unsupported";
  });
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const showDeviceNotification = (title, body, tag) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const osNotification = new Notification(title, {
      body,
      icon: "/src/assets/logo.png",
      tag: tag || `order-${Date.now()}`,
    });

    osNotification.onclick = () => {
      window.focus();
      window.location.assign("/dashboard/orders");
      osNotification.close();
    };
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    const current = Notification.permission;
    setPermission(current);

    if (current === "granted") {
      showDeviceNotification(
        "Device Notifications Active",
        "You will now receive order alerts in your device notification bar.",
        "test-active"
      );
      return;
    }

    if (current === "default") {
      try {
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === "granted") {
          showDeviceNotification(
            "Device Notifications Enabled!",
            "New customer orders will now appear in your device notification bar.",
            "enabled-confirm"
          );
        }
      } catch {
        // Ignore browser rejection errors
      }
    }
  };

  useEffect(() => {
    if (!isAdmin) return;

    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
      if (Notification.permission === "default") {
        Notification.requestPermission()
          .then((res) => setPermission(res))
          .catch(() => {});
      }
    }

    const socket = io(SOCKET_URL, {
      withCredentials: true,
    });

    socket.on("connect", () => {
      socket.emit("join-admin");
    });

    socket.on("new-order", (order) => {
      const title = "New Order Received!";
      const body = `${order.customerName} placed a ${order.paymentMethod} order for Rs ${Number(
        order.amount || 0
      ).toLocaleString()}`;

      toast.add({
        title,
        description: body,
        type: "success",
      });

      showDeviceNotification(title, body, `order-${order.orderId || Date.now()}`);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAdmin]);

  if (
    !isAdmin ||
    bannerDismissed ||
    permission === "granted" ||
    permission === "unsupported"
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-gray-900 text-white rounded-xl shadow-lg border border-gray-700 p-4 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          {permission === "denied" ? (
            <BellOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <Bell className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
          )}

          <div className="space-y-1.5">
            <p className="font-semibold text-sm text-white">
              {permission === "denied"
                ? "Device Notifications Blocked"
                : "Enable Device Order Alerts"}
            </p>

            {permission === "denied" ? (
              <p className="text-gray-300 leading-relaxed">
                Notifications are blocked in your browser. Click the{" "}
                <span className="font-semibold text-white">lock / settings icon</span>{" "}
                next to the address bar, set{" "}
                <span className="font-semibold text-white">Notifications</span> to{" "}
                <span className="font-semibold text-white">Allow</span>, then click
                below.
              </p>
            ) : (
              <p className="text-gray-300 leading-relaxed">
                Get instant system alerts in your device notification bar whenever a
                customer places an order.
              </p>
            )}

            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={handleEnableNotifications}
                className="bg-pink-600 hover:bg-pink-700 text-white font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                {permission === "denied" ? "I Allowed It — Check Again" : "Allow Notifications"}
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setBannerDismissed(true)}
          aria-label="Dismiss notification prompt"
          className="text-gray-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AdminOrderNotifier;