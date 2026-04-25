import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { formatPrice } from '../lib/utils';
import { useCart } from '../App';
import { Search, SlidersHorizontal, Plus } from 'lucide-react';
import { motion, useScroll, useMotionValueEvent } from 'motion/react';

export default function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [maxPrice, setMaxPrice] = useState(5000000); // 5M VND
  const { addToCart } = useCart();

  // Scroll logic for Filter Bar
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() || 0;
    if (latest > previous && latest > 150) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  const categories = ['Tất cả', 'Chăm sóc da', 'Trang điểm', 'Nước hoa', 'Chăm sóc cơ thể'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, 'products'), orderBy('name'));
        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Product));
        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categoryMap: Record<string, string> = {
    'Chăm sóc da': 'Chăm sóc da',
    'Trang điểm': 'Trang điểm',
    'Nước hoa': 'Nước hoa',
    'Chăm sóc cơ thể': 'Chăm sóc cơ thể'
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Normalize category for comparison
    const productCategory = categoryMap[p.category] || p.category;
    const matchesCategory = selectedCategory === 'Tất cả' || productCategory === selectedCategory;
    
    const matchesPrice = p.price <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden bg-brand-100">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-40 mix-blend-multiply"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1596462502278-27bf8737523c?q=80&w=1600&auto=format&fit=crop')` }}
        />
        <div className="relative z-10 text-center space-y-6 px-6">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs uppercase tracking-[0.4em] text-brand-600 font-bold"
          >
            Bộ sưu tập mới 2026
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-8xl font-serif text-gray-900 leading-tight"
          >
            Vẻ rạng ngời <br /> <span className="italic">Hữu cơ</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-md mx-auto text-sm md:text-base text-gray-600 leading-relaxed"
          >
            Khám phá bộ sưu tập mỹ phẩm thực vật chất lượng cao, giúp đánh thức vẻ rạng rỡ vốn có của bạn.
          </motion.p>
        </div>
      </section>
      
      {/* Filter Bar */}
      <motion.section 
        initial={false}
        animate={{ 
          y: hidden ? -100 : 0,
          opacity: hidden ? 0 : 1,
          height: hidden ? 0 : 'auto'
        }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="max-w-7xl mx-auto px-6 sticky top-20 z-40 bg-white py-4 border-b border-brand-50 overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
          <div className="flex items-center space-x-2 bg-white border border-brand-100 rounded-full px-4 py-2 w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm kiếm sản phẩm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>

          <div className="flex flex-col space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest text-brand-400">
              <span>Khoảng giá</span>
              <span>Dưới {formatPrice(maxPrice)}</span>
            </div>
            <input 
              type="range" min="0" max="5000000" step="100000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-brand-500 h-1 bg-brand-100 rounded-full appearance-none cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-widest transition-all whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-200' 
                    : 'bg-white text-gray-500 border border-brand-100 hover:border-brand-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="space-y-4 animate-pulse">
                <div className="aspect-[4/5] bg-brand-100 rounded-2xl" />
                <div className="h-4 bg-brand-100 w-3/4 rounded" />
                <div className="h-4 bg-brand-100 w-1/4 rounded" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 font-serif italic text-xl">Không tìm thấy sản phẩm phù hợp với tìm kiếm của bạn.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
            {filteredProducts.map((p, idx) => (
              <motion.div 
                key={p.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (idx % 4) * 0.1 }}
                className="group cursor-pointer"
                onClick={() => navigate(`/product/${p.id}`)}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-brand-50 mb-6">
                  <img 
                    src={p.imageUrl} 
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest text-brand-600">
                      {categoryMap[p.category] || p.category}
                    </span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(p);
                    }}
                    className="absolute bottom-4 right-4 bg-brand-500 text-white p-3 rounded-full shadow-xl shadow-brand-200 transform translate-y-20 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 active:scale-95"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-gray-900 group-hover:text-brand-600 transition-colors">{p.name}</h3>
                  <p className="text-sm font-serif italic text-gray-500">{formatPrice(p.price)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
