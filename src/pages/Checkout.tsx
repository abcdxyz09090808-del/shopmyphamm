import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useCart } from '../App';
import { formatPrice } from '../lib/utils';
import { toast } from 'react-hot-toast';
import { motion } from 'motion/react';
import { ChevronRight, CreditCard, Truck, ShieldCheck } from 'lucide-react';

export default function Checkout() {
  const { cart, totalAmount, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    note: ''
  });
  const navigate = useNavigate();

  if (cart.length === 0) {
    navigate('/');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const orderData = {
        userId: auth.currentUser?.uid || null,
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total: totalAmount,
        status: 'pending',
        customerInfo: {
          name: formData.name,
          phone: formData.phone,
          address: formData.address
        },
        note: formData.note,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'orders'), orderData);
      toast.success('Đơn hàng của bạn đã được đặt thành công! Hãy chờ đón sự lung linh sắp tới nhé.');
      clearCart();
      navigate('/');
    } catch (error: any) {
      toast.error('Đặt hàng thất bại: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-20">
      <div className="flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] font-bold text-gray-400 mb-12">
        <span className="text-brand-500">Giỏ hàng</span>
        <ChevronRight className="w-3 h-3" />
        <span className="text-gray-900">Thanh toán</span>
        <ChevronRight className="w-3 h-3" />
        <span>Xác nhận</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Form Side */}
        <section className="space-y-12">
          <header className="space-y-4">
            <h1 className="text-4xl font-serif">Thông tin giao hàng</h1>
            <p className="text-sm text-gray-500 italic">Vui lòng cung cấp thông tin giao hàng để chúng tôi hoàn thiện đơn hàng.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Họ và tên</label>
                <input 
                  type="text" required 
                  className="w-full bg-brand-50 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Số điện thoại</label>
                <input 
                  type="tel" required 
                  className="w-full bg-brand-50 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Địa chỉ giao hàng</label>
              <textarea 
                required rows={3}
                className="w-full bg-brand-50 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200 resize-none"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Ghi chú giao hàng (Tùy chọn)</label>
              <input 
                type="text"
                className="w-full bg-brand-50 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
                value={formData.note}
                onChange={(e) => setFormData({...formData, note: e.target.value})}
                placeholder="Mã cửa, hướng dẫn giao hàng..."
              />
            </div>

            <div className="pt-8 space-y-6">
              <div className="bg-white border border-brand-100 rounded-3xl p-6 flex items-start space-x-4">
                <div className="bg-brand-50 p-3 rounded-full text-brand-500">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest">Thanh toán khi nhận hàng</h4>
                  <p className="text-xs text-gray-500 mt-1">Thanh toán sẽ được thu khi bạn nhận được sản phẩm.</p>
                </div>
              </div>

              <button 
                disabled={loading}
                className="w-full bg-brand-500 text-white rounded-2xl py-6 font-bold uppercase tracking-[0.2em] text-sm shadow-xl shadow-brand-200 hover:bg-brand-600 transition-all active:scale-[0.98]"
              >
                {loading ? 'Đang xử lý thanh toán...' : `Đặt hàng • ${formatPrice(totalAmount)}`}
              </button>
            </div>
          </form>
        </section>

        {/* Order Summary Side */}
        <section className="lg:pl-10">
          <div className="bg-brand-50/50 p-10 rounded-[3rem] space-y-10 border border-brand-100">
            <h2 className="text-xs uppercase font-bold tracking-[0.3em] text-gray-900 border-b border-brand-100 pb-6">Các mục của bạn</h2>
            
            <div className="space-y-6 max-h-[40vh] overflow-y-auto pr-4 scrollbar-hide">
              {cart.map(item => (
                <div key={item.id} className="flex items-center space-x-4">
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-white flex-shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-medium">{item.name}</h4>
                    <p className="text-xs text-gray-500 font-serif italic">{item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-10 border-t border-brand-100">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-2 text-gray-500">
                  <Truck className="w-4 h-4" />
                  <span>Miễn phí vận chuyển</span>
                </div>
                <span className="text-brand-500 font-bold uppercase tracking-widest text-[10px]">Free</span>
              </div>
              <div className="flex justify-between items-center pt-4">
                <span className="text-xs uppercase font-bold tracking-[0.2em]">Tổng cộng</span>
                <span className="text-3xl font-serif text-brand-600">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl flex items-center space-x-4 border border-brand-100">
              <ShieldCheck className="w-8 h-8 text-brand-200" />
              <p className="text-[10px] text-gray-500 uppercase tracking-widest leading-relaxed">
                Cam kết bền vững: Tất cả bao bì vận chuyển của chúng tôi đều có thể phân hủy sinh học và trung hòa carbon.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
