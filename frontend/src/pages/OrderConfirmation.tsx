import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Package, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

type Order = {
  id: string;
  status: string;
  grandTotal: number;
};

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/orders/${id}`, {
          headers: { Authorization: token ? `Bearer ${token}` : '' },
        });
        setOrder(res.data);
        setLoading(false);

        // Trigger confetti on successful load
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899'],
        });
      } catch (err) {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl w-full"
      >
        {/* Success Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-600" />
          </motion.div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Order Confirmed!
          </h1>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            Thank you for shopping with us. Your order is confirmed and will be processed soon.
          </p>
        </div>

        {/* Order Details Card */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
          </div>
        ) : order ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
          >
            <div className="space-y-5 text-left">
              <div className="flex items-center gap-3 text-gray-700">
                <Package className="w-5 h-5 text-emerald-600" />
                <span className="font-medium">Order ID:</span>
                <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{order.id}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-5 h-5 rounded-full bg-yellow-400"></div>
                <span className="font-medium">Status:</span>
                <span className="capitalize text-yellow-600 font-semibold">{order.status}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-5 h-5 rounded-full bg-green-500"></div>
                <span className="font-medium">Total Paid:</span>
                <span className="text-2xl font-bold text-green-600">
                  ₹{Number(order.grandTotal).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 text-center">
                A confirmation email has been sent to your inbox.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center">
            Failed to load order details. Please try again later.
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/products"
            className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-black to-gray-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          >
            <ShoppingBag className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            Continue Shopping
          </Link>

          {id && (
            <Link
              to={`/orders/${id}`}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-emerald-600 text-emerald-600 font-medium rounded-xl hover:bg-emerald-50 transform hover:-translate-y-1 transition-all duration-200"
            >
              <Package className="w-5 h-5" />
              Track Order
            </Link>
          )}
        </div>

        {/* Footer Note */}
        <p className="mt-12 text-center text-sm text-gray-500">
          Need help? <a href="/support" className="text-emerald-600 hover:underline">Contact Support</a>
        </p>
      </motion.div>
    </div>
  );
}