import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { ShoppingCart, User, LogOut, Menu, X, Search, ChevronRight } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { CartItem, Product, UserProfile } from './types';
import { formatPrice } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Home from './pages/Home';
import Admin from './pages/Admin';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import StaticPage from './pages/StaticPage';
import Profile from './pages/Profile';
import { Facebook, Instagram } from 'lucide-react';

// Context
interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
          const isAdminEmail = firebaseUser.email === 'nghyn5851@gmail.com';
          
          try {
            const docRef = doc(db, 'users', firebaseUser.uid);
            const docSnap = await getDoc(docRef);
            
            let userData: UserProfile;
            if (docSnap.exists()) {
              userData = docSnap.data() as UserProfile;
              // Update last active
              await setDoc(docRef, { lastActive: serverTimestamp() }, { merge: true });
            } else {
              userData = { 
                uid: firebaseUser.uid, 
                email: firebaseUser.email || '', 
                role: isAdminEmail ? 'admin' : 'user'
              };
              // Create missing profile
              await setDoc(docRef, {
                ...userData,
                createdAt: serverTimestamp(),
                lastActive: serverTimestamp()
              });
            }

            if (isAdminEmail && userData.role !== 'admin') {
              userData.role = 'admin';
              await setDoc(docRef, { role: 'admin' }, { merge: true });
            }
            
            setUser(userData);
          } catch (err: any) {
            console.warn("User profile sync issue:", err.message);
            setUser({ 
              uid: firebaseUser.uid, 
              email: firebaseUser.email || '', 
              role: isAdminEmail ? 'admin' : 'user' 
            });
          }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        toast.success(`Đã cập nhật số lượng ${product.name} trong giỏ hàng`);
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      toast.success(`Đã thêm ${product.name} vào giỏ hàng`);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
    toast.error('Đã xóa khỏi giỏ hàng');
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty < 1) return;
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-brand-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, totalAmount }}>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar user={user} cartCount={cartCount} />
          <main className="flex-grow pt-20">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin/*" element={user?.role === 'admin' ? <Admin /> : <Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/page/:slug" element={<StaticPage />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="bottom-right" />
        </div>
      </Router>
    </CartContext.Provider>
  );
}

function Navbar({ user, cartCount }: { user: UserProfile | null; cartCount: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    toast.success('Đã đăng xuất');
  };

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-300 px-6 py-4 flex items-center justify-between",
      scrolled ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-brand-100" : "bg-transparent"
    )}>
      <Link to="/" className="text-2xl font-serif font-bold tracking-tight text-brand-600">
        LUMINA
      </Link>

      <div className="hidden md:flex items-center space-x-8 text-sm font-medium uppercase tracking-widest text-gray-600">
        <Link to="/" className="hover:text-brand-500 transition-colors">Cửa hàng</Link>
        {user?.role === 'admin' && <Link to="/admin" className="hover:text-brand-500 transition-colors">Quản trị</Link>}
        <div className="flex items-center space-x-6 pl-8 border-l border-brand-100">
          <Link to="/cart" className="relative hover:text-brand-500 transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-brand-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="flex items-center space-x-4">
              <Link to="/profile" className="flex items-center space-x-2 group">
                 <div className="w-8 h-8 rounded-full bg-brand-50 flex items-center justify-center text-brand-500 group-hover:bg-brand-100 transition-colors">
                   <User className="w-4 h-4" />
                 </div>
                 <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hidden lg:block">Tài khoản</span>
              </Link>
              <button onClick={handleLogout} className="hover:text-brand-500 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hover:text-brand-500 transition-colors">
              <User className="w-5 h-5" />
            </Link>
          )}
        </div>
      </div>

      <button className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
        <Menu className="w-6 h-6 text-brand-600" />
      </button>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 bg-white z-[60] flex flex-col p-8"
          >
            <div className="flex justify-end">
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-8 h-8 text-brand-600" />
              </button>
            </div>
            <div className="flex-grow flex flex-col items-center justify-center space-y-8 text-2xl font-serif">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Cửa hàng</Link>
              <Link to="/cart" onClick={() => setMobileMenuOpen(false)}>Giỏ hàng ({cartCount})</Link>
              {user && <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>Tài khoản</Link>}
              {user?.role === 'admin' && <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Bảng quản trị</Link>}
              {user ? (
                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="text-brand-500">Đăng xuất</button>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Đăng nhập</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-t border-brand-100 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-16">
        <div>
          <h4 className="text-sm font-bold text-gray-900 mb-8 uppercase tracking-wider">Về chúng tôi</h4>
          <ul className="space-y-3 text-xs text-gray-500 font-medium">
            <li><Link to="/page/story" className="hover:text-brand-500 transition-colors">Câu chuyện thương hiệu</Link></li>
            <li><Link to="/page/stores" className="hover:text-brand-500 transition-colors">Hệ thống cửa hàng</Link></li>
            <li><Link to="/page/jobs" className="hover:text-brand-500 transition-colors">Tuyển dụng</Link></li>
            <li><Link to="/page/contact" className="hover:text-brand-500 transition-colors">Liên hệ</Link></li>
            <li className="pt-2 text-gray-400">Hotline: 1900 636 510</li>
            <li className="text-gray-400">Email: contact@qhskinlab.com</li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-gray-900 mb-8 uppercase tracking-wider">Chính sách</h4>
          <ul className="space-y-3 text-xs text-gray-500 font-medium">
            <li><Link to="/page/privacy" className="hover:text-brand-500 transition-colors">Chính sách bảo mật</Link></li>
            <li><Link to="/page/terms" className="hover:text-brand-500 transition-colors">Điều khoản sử dụng</Link></li>
            <li><Link to="/page/returns" className="hover:text-brand-500 transition-colors">Chính sách đổi trả</Link></li>
            <li><Link to="/page/shipping" className="hover:text-brand-500 transition-colors">Chính sách vận chuyển</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-gray-900 mb-8 uppercase tracking-wider">Hỗ trợ khách hàng</h4>
          <ul className="space-y-3 text-xs text-gray-500 font-medium">
            <li><Link to="/page/guide" className="hover:text-brand-500 transition-colors">Hướng dẫn mua hàng</Link></li>
            <li><Link to="/page/payment" className="hover:text-brand-500 transition-colors">Phương thức thanh toán</Link></li>
            <li><Link to="/page/faq" className="hover:text-brand-500 transition-colors">Câu hỏi thường gặp</Link></li>
            <li><Link to="/page/tracking" className="hover:text-brand-500 transition-colors">Tra cứu đơn hàng</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-gray-900 mb-8 uppercase tracking-wider">Kết nối với chúng tôi</h4>
          <div className="flex items-center space-x-4">
            <a href="#" className="text-gray-900 hover:text-brand-500 transition-colors">
              <Facebook className="w-6 h-6" strokeWidth={1.5} />
            </a>
            <a href="#" className="text-gray-900 hover:text-brand-500 transition-colors">
              <Instagram className="w-6 h-6" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto pt-8 border-t border-brand-50 flex justify-center">
        <p className="text-[11px] text-gray-400 font-medium">
          © 2026 Q&H SKINLAB Clone. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

// Helper for class names
import { cn } from './lib/utils';
