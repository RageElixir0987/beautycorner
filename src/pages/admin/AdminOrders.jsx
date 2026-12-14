import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from '@/components/ui/toast';
import { Check, Pencil, Plus, X } from 'lucide-react';

const DEFAULT_STATUS_OPTIONS = ['Pending', 'Paid', 'Failed', 'Delivered'];
const STORAGE_KEY = 'admin_custom_order_statuses';

const isDeliveredStatus = (status = '') => {
  const s = String(status).trim().toLowerCase();
  return s === 'delivered' || s === 'completed' || s === 'success';
};

const getStatusBadgeClasses = (status = '') => {
  const s = String(status).trim().toLowerCase();
  if (isDeliveredStatus(s)) {
    return 'bg-green-800 text-white';
  }
  if (s === 'paid') {
    return 'bg-green-700 text-white';
  }
  if (['failed', 'cancelled', 'canceled', 'rejected', 'returned'].includes(s)) {
    return 'bg-red-100 text-red-700';
  }
  return 'bg-yellow-100 text-yellow-700';
};

const getStatusSelectClasses = (status = '') => {
  if (isDeliveredStatus(status)) {
    return 'border-green-800 bg-green-800 text-white font-medium';
  }
  return 'border-gray-300 bg-white text-gray-800';
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  // Custom reusable status options managed by admin
  const [customOptions, setCustomOptions] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved)
        ? saved
            .map((opt) =>
              String(opt).trim().toLowerCase() === 'success' ? 'Delivered' : opt
            )
            .filter(Boolean)
        : [];
    } catch {
      return [];
    }
  });
  const [newOptionInput, setNewOptionInput] = useState('');

  // Per-row manual inline status editor
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [manualStatusText, setManualStatusText] = useState('');

  const baseUrl = import.meta.env.VITE_URL || 'https://beautycorner-1.onrender.com';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customOptions));
  }, [customOptions]);

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const { data } = await axios.get(`${baseUrl}/api/v1/order/all`, {
          headers: getAuthHeaders(),
        });
        if (!active) return;

        if (data?.success) {
          const list = Array.isArray(data.orders)
            ? data.orders
            : Array.isArray(data.data)
            ? data.data
            : [];
          setOrders(list);
        } else {
          setOrders([]);
          setFetchError(data?.message || 'Failed to load orders.');
        }
      } catch (error) {
        if (!active) return;
        console.error('Failed to fetch admin orders:', error);
        setFetchError(
          error.response?.data?.message ||
            error.message ||
            'Could not connect to orders API.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, [baseUrl]);

  const allStatusOptions = useMemo(() => {
    const fromOrders = orders
      .map((o) =>
        String(o.status || '').trim().toLowerCase() === 'success'
          ? 'Delivered'
          : o.status
      )
      .filter(Boolean);
    return [...new Set([...DEFAULT_STATUS_OPTIONS, ...customOptions, ...fromOrders])];
  }, [orders, customOptions]);

  const handleAddStatusOption = (e) => {
    e.preventDefault();
    const cleaned = newOptionInput.trim();
    if (!cleaned) return;

    const normalizedCleaned =
      cleaned.toLowerCase() === 'success' ? 'Delivered' : cleaned;

    const exists = allStatusOptions.some(
      (opt) => opt.toLowerCase() === normalizedCleaned.toLowerCase()
    );
    if (exists) {
      toast.add({
        title: 'Already Exists',
        description: `"${normalizedCleaned}" is already in your status options`,
        type: 'error',
      });
      return;
    }

    setCustomOptions((prev) => [...prev, normalizedCleaned]);
    setNewOptionInput('');
    toast.add({
      title: 'Status Option Added',
      description: `"${normalizedCleaned}" added to status options`,
      type: 'success',
    });
  };

  const handleDeleteCustomOption = (optToRemove) => {
    setCustomOptions((prev) =>
      prev.filter((opt) => opt.toLowerCase() !== optToRemove.toLowerCase())
    );
    if (statusFilter.toLowerCase() === optToRemove.toLowerCase()) {
      setStatusFilter('All');
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    const trimmed = (nextStatus || '').trim();
    if (!trimmed) {
      toast.add({
        title: 'Invalid Status',
        description: 'Please enter a status name',
        type: 'error',
      });
      return;
    }

    setUpdatingId(orderId);
    try {
      const { data } = await axios.put(
        `${baseUrl}/api/v1/order/${orderId}/status`,
        { status: trimmed },
        {
          headers: getAuthHeaders(),
        }
      );

      if (data.success) {
        setOrders((prev) =>
          prev.map((ord) =>
            ord._id === orderId
              ? data.order || { ...ord, status: trimmed }
              : ord
          )
        );
        setEditingOrderId(null);
        setManualStatusText('');
        toast.add({
          title: 'Status Updated',
          description: `Order status changed to "${trimmed}"`,
          type: 'success',
        });
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.add({
        title: 'Update Failed',
        description: error.response?.data?.message || 'Could not update status',
        type: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const startManualEdit = (order) => {
    setEditingOrderId(order._id);
    setManualStatusText(order.status || '');
  };

  const cancelManualEdit = () => {
    setEditingOrderId(null);
    setManualStatusText('');
  };

  const filteredOrders =
    statusFilter === 'All'
      ? orders
      : orders.filter((order) => {
          const ordStatus = (order.status || '').toLowerCase();
          if (statusFilter.toLowerCase() === 'delivered') {
            return isDeliveredStatus(ordStatus);
          }
          return ordStatus === statusFilter.toLowerCase();
        });

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading all orders...
      </div>
    );
  }

  return (
    <div className="px-4 md:pl-[330px] md:pr-8 py-20 mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Admin - All Orders</h1>

        {fetchError && (
          <div className="mb-3 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs sm:text-sm">
            {fetchError}
          </div>
        )}

        {/* Status Section Below Orders Tab */}
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Status</h2>
              <p className="text-xs text-gray-500">
                Add custom status options below or click Edit on any order to type a status manually.
              </p>
            </div>

            {/* Add new status option manually */}
            <form onSubmit={handleAddStatusOption} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newOptionInput}
                onChange={(e) => setNewOptionInput(e.target.value)}
                placeholder="New status option (e.g. Dispatched)"
                className="border border-gray-300 rounded-md px-3 py-1.5 text-xs bg-white text-gray-800 focus:outline-none focus:border-gray-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Option
              </button>
            </form>
          </div>

          {/* Filter pills (with delete button on custom options) */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition ${
                statusFilter === 'All'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
              }`}
            >
              All ({orders.length})
            </button>

            {allStatusOptions.map((tabStatus) => {
              const isCustom = customOptions.some(
                (c) => c.toLowerCase() === tabStatus.toLowerCase()
              );
              const isActive =
                statusFilter.toLowerCase() === tabStatus.toLowerCase();

              return (
                <div
                  key={tabStatus}
                  className={`inline-flex items-center rounded-md border text-xs font-medium transition ${
                    isActive
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setStatusFilter(tabStatus)}
                    className="px-3 py-1.5 cursor-pointer"
                  >
                    {tabStatus}
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      title={`Remove "${tabStatus}" option`}
                      onClick={() => handleDeleteCustomOption(tabStatus)}
                      className="pr-2 pl-0.5 py-1.5 opacity-70 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <datalist id="order-status-suggestions">
        {allStatusOptions.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>

      {filteredOrders.length === 0 ? (
        <p className="text-gray-500">No orders found.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2.5 border">Order ID</th>
                <th className="px-4 py-2.5 border">User</th>
                <th className="px-4 py-2.5 border">Shipping Address</th>
                <th className="px-4 py-2.5 border">Products</th>
                <th className="px-4 py-2.5 border">Amount</th>
                <th className="px-4 py-2.5 border">Status</th>
                <th className="px-4 py-2.5 border">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const userName =
                  order.user?.name ||
                  [order.user?.firstName, order.user?.lastName]
                    .filter(Boolean)
                    .join(' ') ||
                  order.shippingAddress?.fullName ||
                  'Unknown';

                const addr = order.shippingAddress || {};
                const currency = order.currency || 'Rs';
                const isEditing = editingOrderId === order._id;

                return (
                  <tr key={order._id} className="hover:bg-gray-50 align-top">
                    <td className="px-4 py-2.5 border font-mono text-xs">
                      {order._id}
                    </td>
                    <td className="px-4 py-2.5 border">
                      <div className="font-medium">{userName}</div>
                      <div className="text-xs text-gray-500 break-all">
                        {order.user?.email || addr.email || 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 border min-w-[200px] max-w-[260px]">
                      {addr.fullName || addr.phone || addr.email || addr.address ? (
                        <div className="space-y-0.5 text-xs text-gray-700">
                          {addr.fullName && (
                            <p className="font-semibold text-gray-900 break-words">
                              {addr.fullName}
                            </p>
                          )}
                          {addr.phone && (
                            <p className="break-words">{addr.phone}</p>
                          )}
                          {addr.email && (
                            <p className="text-gray-500 break-all">{addr.email}</p>
                          )}
                          {addr.address && (
                            <p className="text-gray-800 break-words pt-0.5">
                              {addr.address}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No address</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 border">
                      <div className="space-y-2">
                        {(order.products || []).map((p, idx) => {
                          const productName =
                            p.productId?.productName ||
                            p.productName ||
                            'Product';

                          const regularPrice = Number(
                            p.price ?? p.productId?.productPrice ?? 0
                          );
                          const rawDiscount = Number(
                            p.discountedPrice ??
                              p.productId?.discountedPrice ??
                              p.productId?.discountPrice ??
                              0
                          );
                          const hasDiscount =
                            rawDiscount > 0 && rawDiscount < regularPrice;
                          const unitPrice = hasDiscount
                            ? rawDiscount
                            : regularPrice;

                          return (
                            <div
                              key={p._id || idx}
                              className="text-sm border-b last:border-b-0 pb-1.5 last:pb-0"
                            >
                              <div className="font-medium text-gray-900">
                                {productName} × {p.quantity}
                              </div>

                              {(p.color || p.size) && (
                                <div className="flex flex-wrap gap-1.5 mt-0.5 text-xs text-gray-600">
                                  {p.color && (
                                    <span className="bg-gray-100 px-1.5 py-0.5 rounded">
                                      Color: <strong>{p.color}</strong>
                                    </span>
                                  )}
                                  {p.size && (
                                    <span className="bg-gray-100 px-1.5 py-0.5 rounded">
                                      Size: <strong>{p.size}</strong>
                                    </span>
                                  )}
                                </div>
                              )}

                              {unitPrice > 0 && (
                                <div className="text-xs text-gray-700 mt-0.5">
                                  {currency} {unitPrice.toLocaleString()} each
                                  {hasDiscount && (
                                    <span className="ml-1.5 text-gray-400 line-through">
                                      {currency} {regularPrice.toLocaleString()}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 border font-semibold whitespace-nowrap">
                      {currency} {Number(order.amount || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 border min-w-[210px]">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleStatusChange(order._id, manualStatusText);
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            list="order-status-suggestions"
                            value={manualStatusText}
                            onChange={(e) => setManualStatusText(e.target.value)}
                            placeholder="Type status..."
                            autoFocus
                            disabled={updatingId === order._id}
                            className="border border-gray-400 rounded px-2 py-1 text-xs bg-white text-gray-900 w-32 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={updatingId === order._id}
                            title="Save status"
                            className="p-1.5 rounded bg-gray-800 text-white hover:bg-gray-900 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelManualEdit}
                            disabled={updatingId === order._id}
                            title="Cancel"
                            className="p-1.5 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-block w-fit px-2 py-0.5 rounded text-xs font-medium ${getStatusBadgeClasses(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>

                            <button
                              type="button"
                              onClick={() => startManualEdit(order)}
                              title="Edit status manually"
                              className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 border border-gray-300 rounded px-1.5 py-0.5 bg-white cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              Edit
                            </button>
                          </div>

                          <select
                            aria-label={`Quick select status for order ${order._id}`}
                            value={order.status}
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              handleStatusChange(order._id, e.target.value)
                            }
                            className={`border rounded px-2 py-1 text-xs cursor-pointer disabled:opacity-50 ${getStatusSelectClasses(
                              order.status
                            )}`}
                          >
                            {allStatusOptions.map((opt) => (
                              <option
                                key={opt}
                                value={opt}
                                className="bg-white text-gray-900"
                              >
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 border whitespace-nowrap">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;