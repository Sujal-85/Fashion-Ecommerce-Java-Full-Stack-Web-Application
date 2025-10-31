import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';

type OrderItem = {
  titleSnapshot: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
};

type Order = {
  id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  grandTotal: number;
  items?: OrderItem[];
};

const statusSteps = [
  { status: 'pending', label: 'Order Placed', icon: ShoppingBag },
  { status: 'processing', label: 'Processing', icon: Package },
  { status: 'shipped', label: 'Shipped', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const statusColors: Record<string, { bg: string; dot: string; text: string }> = {
  pending: { bg: 'bg-yellow-50', dot: 'bg-yellow-500', text: 'text-yellow-700' },
  processing: { bg: 'bg-blue-50', dot: 'bg-blue-500', text: 'text-blue-700' },
  shipped: { bg: 'bg-purple-50', dot: 'bg-purple-500', text: 'text-purple-700' },
  delivered: { bg: 'bg-green-50', dot: 'bg-green-500', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-700' },
};

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/orders/${id}`, {
          headers: { Authorization: token ? `Bearer ${token}` : '' },
        });
        setOrder(res.data);
        setLoading(false);

        // Confetti if delivered
        if (res.data.status === 'delivered') {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#10b981', '#34d399', '#6ee7b7'],
          });
        }
      } catch (err) {
        setError(true);
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const currentStepIndex = order
    ? statusSteps.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            to="/orders"
            className="p-2 rounded-full hover:bg-white shadow-sm transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Track Order</h1>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-8 animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-white rounded-xl shadow-sm animate-pulse p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center"
          >
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-800">Order Not Found</h3>
            <p className="text-red-600 mt-2">We couldn't find this order. Please check the ID and try again.</p>
          </motion.div>
        )}

        {/* Success State */}
        {order && !loading && !error && (
          <>
            {/* Status Header Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl shadow-xl p-8 mb-8 border ${statusColors[order.status]?.bg || 'bg-gray-50'}`}
            >
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${statusColors[order.status]?.dot || 'bg-gray-500'}`} />
                    <span className={`text-sm font-medium uppercase tracking-wider ${statusColors[order.status]?.text || 'text-gray-700'}`}>
                      {order.status}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mt-1">Order #{order.id}</h2>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    ₹{Number(order.grandTotal).toFixed(2)}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Tracking Timeline */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                Order Status Timeline
              </h3>

              <div className="relative">
                {statusSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <motion.div
                      key={step.status}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center gap-4 mb-6 last:mb-0"
                    >
                      <div className="relative flex-shrink-0">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                            isActive
                              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg'
                              : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        {idx < statusSteps.length - 1 && (
                          <div
                            className={`absolute top-12 left-6 w-0.5 h-16 -translate-x-1/2 transition-all ${
                              idx < currentStepIndex ? 'bg-emerald-500' : 'bg-gray-300'
                            }`}
                          />
                        )}
                      </div>

                      <div className="flex-1">
                        <p className={`font-medium ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                          {step.label}
                        </p>
                        {isCurrent && (
                          <p className="text-sm text-emerald-600 mt-1">Currently here</p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl shadow-xl p-8"
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Order Items</h3>
                <div className="space-y-4">
                  {order.items.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-shadow"
                    >
                      {/* Product Image */}
                      <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.titleSnapshot} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const img = e.currentTarget as HTMLImageElement;
                              img.src = 'https://via.placeholder.com/100x100?text=No+Image';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <Package className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.titleSnapshot}</p>
                        <p className="text-sm text-gray-500">
                          Quantity: <span className="font-semibold">{item.quantity}</span>
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold text-emerald-600">
                          ₹{(item.unitPrice * item.quantity).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          ₹{item.unitPrice.toFixed(2)} each
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200 flex justify-between items-center">
                  <p className="text-lg font-semibold text-gray-700">Grand Total</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    ₹{Number(order.grandTotal).toFixed(2)}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Back to Orders */}
            <div className="mt-10 text-center">
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
              >
                <Package className="w-5 h-5" />
                View All Orders
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}