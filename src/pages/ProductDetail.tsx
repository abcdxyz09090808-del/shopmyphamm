import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, Review } from '../types';
import { useCart } from '../App';
import { formatPrice, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
          
          const reviewsRef = collection(db, 'reviews');
          const q = query(reviewsRef, where('productId', '==', id), orderBy('createdAt', 'desc'), limit(10));
          const reviewSnap = await getDocs(q);
          const reviewsData = reviewSnap.docs.map(d => ({ id: d.id, ...d.data() } as Review));
          setReviews(reviewsData);
        } else {
          toast.error("Không tìm thấy sản phẩm");
          navigate('/');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin"></div>
    </div>
  );

  const categoryMap: Record<string, string> = {
    'Skincare': 'Chăm sóc da',
    'Makeup': 'Trang điểm',
    'Fragrance': 'Nước hoa',
    'Body Care': 'Chăm sóc cơ thể'
  };

  if (!product) return null;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
        addToCart(product);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-24">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-gray-400 hover:text-brand-500 transition-colors mb-12 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400">Quay lại</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-24">
        {/* Gallery */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-[4/5] rounded-[3rem] overflow-hidden bg-brand-50 border border-brand-100 shadow-2xl shadow-brand-50"
        >
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
          />
          <div className="absolute top-8 left-8">
            <span className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-brand-600">
              {categoryMap[product.category] || product.category}
            </span>
          </div>
        </motion.div>

        {/* Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col space-y-8"
        >
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-serif text-gray-900 leading-tight">{product.name}</h1>
            <div className="flex items-center space-x-6">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-4 h-4 fill-current", i >= (product.rating || 5) && "text-gray-200")} />
                ))}
                <span className="ml-2 text-xs font-bold text-gray-400">({product.reviewCount || 0} đánh giá)</span>
              </div>
              <div className="h-4 w-px bg-gray-200"></div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">
                Đã bán {product.salesCount || 0}+
              </span>
            </div>
          </div>

          <p className="text-3xl font-serif text-brand-600">{formatPrice(product.price)}</p>

          <p className="text-gray-500 text-base leading-relaxed italic">
            {product.description}
          </p>

          <div className="space-y-6 pt-6 border-t border-brand-50">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Số lượng</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500">Còn {product.stock} trong kho</span>
            </div>
            
            <div className="flex space-x-4">
              <div className="flex items-center bg-brand-50 rounded-2xl px-4 border border-brand-100">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-brand-500 hover:text-brand-700 font-bold"
                >–</button>
                <span className="w-12 text-center text-sm font-bold">{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="p-2 text-brand-500 hover:text-brand-700 font-bold"
                >+</button>
              </div>
              
              <button 
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-grow bg-brand-500 text-white rounded-2xl py-4 flex items-center justify-center space-x-3 font-bold uppercase tracking-widest text-xs shadow-xl shadow-brand-100 hover:bg-brand-600 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{product.stock > 0 ? 'Thêm vào giỏ hàng' : 'Hết hàng'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
            {[
              { icon: Truck, label: 'Giao hàng miễn phí', sub: 'Cho đơn trên 500k' },
              { icon: ShieldCheck, label: '100% Chính hãng', sub: 'Nguồn gốc hữu cơ' },
              { icon: RotateCcw, label: 'Đổi trả 30 ngày', sub: 'An tâm mua sắm' }
            ].map((b, i) => (
              <div key={i} className="flex flex-col items-center text-center p-4 rounded-3xl bg-slate-50 border border-brand-50">
                <b.icon className="w-5 h-5 text-brand-400 mb-3" />
                <h4 className="text-[10px] uppercase font-bold tracking-widest text-gray-900">{b.label}</h4>
                <p className="text-[9px] text-gray-400 mt-1">{b.sub}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <section className="pt-24 border-t border-brand-50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <h2 className="text-3xl font-serif text-gray-900">Chia sẻ từ cộng đồng</h2>
          <div className="bg-brand-50 px-6 py-4 rounded-3xl border border-brand-100">
            <div className="flex items-center space-x-4">
              <span className="text-2xl font-serif text-brand-600">{product.rating || '5.0'}</span>
              <div className="flex flex-col">
                <div className="flex text-amber-400">
                  <Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                </div>
                <span className="text-[9px] uppercase font-bold tracking-widest text-gray-400">Dựa trên {product.reviewCount || 0} đánh giá</span>
              </div>
            </div>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-dashed border-brand-200">
            <p className="text-gray-400 italic font-serif">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {reviews.map((r) => (
              <div key={r.id} className="p-8 rounded-[2.5rem] bg-white border border-brand-50 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold uppercase text-xs">
                      {r.userName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">{r.userName}</h4>
                      <p className="text-[10px] text-gray-400">{new Date((r.createdAt as any)?.toDate()).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn("w-3 h-3 fill-current", i >= r.rating && "text-gray-200")} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed italic">"{r.comment}"</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
