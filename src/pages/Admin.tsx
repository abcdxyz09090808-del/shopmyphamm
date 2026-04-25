import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Package, 
  ShoppingBag, 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  ChevronRight,
  Upload,
  CheckCircle2,
  Clock,
  Truck,
  PackageCheck
} from 'lucide-react';
import { 
  collection, 
  query, 
  getDocs, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  orderBy,
  serverTimestamp,
  where
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, forceReconnect } from '../lib/firebase';
import { Product, Order, UserProfile } from '../types';
import { formatPrice, cn } from '../lib/utils';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export default function Admin() {
  const location = useLocation();

  const links = [
    { label: 'Tổng quan', path: '/admin', icon: BarChart3 },
    { label: 'Sản phẩm', path: '/admin/products', icon: Package },
    { label: 'Đơn hàng', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Người dùng', path: '/admin/users', icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row gap-12">
      {/* Sidebar */}
      <aside className="w-full md:w-64 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex items-center space-x-3 px-6 py-4 rounded-2xl text-sm font-bold uppercase tracking-widest transition-all",
                isActive 
                  ? "bg-brand-500 text-white shadow-lg shadow-brand-100" 
                  : "text-gray-500 hover:bg-brand-50 hover:text-brand-500"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </aside>

      {/* Content */}
      <main className="flex-grow bg-white rounded-[2.5rem] p-8 min-h-[60vh] border border-brand-50 shadow-sm overflow-hidden">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/products" element={<ProductManagement />} />
          <Route path="/orders" element={<OrderManagement />} />
          <Route path="/users" element={<UserManagement />} />
        </Routes>
      </main>
    </div>
  );
}

function Overview() {
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const prods = await getDocs(collection(db, 'products'));
      const ords = await getDocs(collection(db, 'orders'));
      const activeUsers = await getDocs(collection(db, 'users'));
      
      const revenue = ords.docs.reduce((acc, doc) => acc + (doc.data().total || 0), 0);
      
      setStats({
        products: prods.size,
        orders: ords.size,
        users: activeUsers.size,
        revenue
      });
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Doanh thu', value: formatPrice(stats.revenue), icon: BarChart3, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'Đơn hàng', value: stats.orders, icon: ShoppingBag, color: 'text-brand-500', bg: 'bg-brand-50' },
    { label: 'Kho hàng', value: stats.products, icon: Package, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Cộng đồng', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  const seedData = async () => {
    const draftProducts = [
      { name: 'Moonlight Serum', price: 1250000, category: 'Chăm sóc da', stock: 50, description: 'A nightly ritual to restore luminescence.', imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop' },
      { name: 'Petal Lip Tint', price: 450000, category: 'Trang điểm', stock: 100, description: 'Soft, organic color for delicate expression.', imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800&auto=format&fit=crop' },
      { name: 'Velvet Rose Lipstick', price: 650000, category: 'Trang điểm', stock: 60, description: 'Deep rose pigment with a silk-matte finish.', imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800&auto=format&fit=crop' },
      { name: 'Cedar & Rose', price: 2100000, category: 'Nước hoa', stock: 25, description: 'An grounding journey through ancient gardens.', imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop' },
      { name: 'Silken Body Butter', price: 850000, category: 'Chăm sóc cơ thể', stock: 40, description: 'Intensive hydration derived from raw botanicals.', imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=800&auto=format&fit=crop' }
    ];

    for (const p of draftProducts) {
      await addDoc(collection(db, 'products'), p);
    }
    toast.success('Dữ liệu kho hàng đã được tạo xong');
    window.location.reload();
  };

  return (
    <div className="space-y-12">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-serif">Trung tâm điều khiển</h2>
          <p className="text-sm text-gray-500 italic mt-2">Các chỉ số định nghĩa sự hiện diện của bạn.</p>
        </div>
        <button 
          onClick={seedData}
          className="text-[10px] uppercase font-bold tracking-widest text-brand-300 hover:text-brand-500 underline underline-offset-4"
        >
          Tạo dữ liệu mẫu
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <motion.div 
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 rounded-[2rem] border border-brand-50 bg-white space-y-4"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", card.bg, card.color)}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400">{card.label}</p>
              <h3 className="text-2xl font-medium mt-1">{card.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({
    name: '', price: 0, imageUrl: '', description: '', category: 'Chăm sóc da', stock: 10
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const categoryMap: Record<string, string> = {
    'Chăm sóc da': 'Chăm sóc da',
    'Trang điểm': 'Trang điểm',
    'Nước hoa': 'Nước hoa',
    'Chăm sóc cơ thể': 'Chăm sóc cơ thể'
  };

  const fetchProducts = async () => {
    const q = query(collection(db, 'products'), orderBy('name'));
    const snap = await getDocs(q);
    setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Safety timeout to prevent getting stuck
    const timeout = setTimeout(async () => {
      setLoading(false);
      toast.error('Phát hiện lỗi kết nối. Đang thử kết nối lại...');
      await forceReconnect();
    }, 15000);

    try {
      console.log("Đang bắt đầu lưu sản phẩm:", currentProduct.name);
      let finalImageUrl = currentProduct.imageUrl;

      if (imageFile) {
        toast.loading('Đang tải ảnh lên...', { id: 'img-upload' });
        try {
          const fileRef = ref(storage, `products/${Date.now()}_${imageFile.name}`);
          await uploadBytes(fileRef, imageFile);
          finalImageUrl = await getDownloadURL(fileRef);
          toast.success('Đã tải ảnh thành công', { id: 'img-upload' });
        } catch (storageErr: any) {
          console.error("Storage Error:", storageErr);
          toast.error('Tải ảnh thất bại (CORS/Lỗi mạng). Vui lòng sử dụng đường dẫn ảnh.', { id: 'img-upload' });
          throw storageErr;
        }
      }

      const productData = { 
        ...currentProduct, 
        imageUrl: finalImageUrl,
        updatedAt: serverTimestamp() 
      };

      if (currentProduct.id) {
        await updateDoc(doc(db, 'products', currentProduct.id), productData);
        toast.success('Sản phẩm đã được cập nhật thành công');
      } else {
        await addDoc(collection(db, 'products'), productData);
        toast.success('Sản phẩm đã được tạo thành công');
      }
      
      setIsEditing(false);
      setCurrentProduct({ name: '', price: 0, imageUrl: '', description: '', category: 'Chăm sóc da', stock: 10 });
      setImageFile(null);
      fetchProducts();
    } catch (error: any) {
      console.error("Save ritual failed critically:", error);
      toast.error(`Divine rejection: ${error.message}`);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Sản phẩm đã được xóa');
      fetchProducts();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-serif">Kho hàng chọn lọc</h2>
          <p className="text-xs text-gray-500 mt-1">Tinh chỉnh bộ sưu tập của bạn.</p>
        </div>
        <button 
          onClick={() => { setIsEditing(true); setCurrentProduct({ name: '', price: 0, imageUrl: '', description: '', category: 'Chăm sóc da', stock: 10 }); }}
          className="bg-brand-500 text-white px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center space-x-2 shadow-lg shadow-brand-100"
        >
          <Plus className="w-4 h-4" />
          <span>Sản phẩm mới</span>
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="bg-brand-50/50 p-8 rounded-[2rem] space-y-6 border border-brand-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Tên</label>
              <input 
                required value={currentProduct.name}
                onChange={(e) => setCurrentProduct({...currentProduct, name: e.target.value})}
                className="w-full bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Giá (VND)</label>
              <input 
                type="number" required value={currentProduct.price}
                onChange={(e) => setCurrentProduct({...currentProduct, price: Number(e.target.value)})}
                className="w-full bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Mô tả</label>
            <textarea 
              required value={currentProduct.description} rows={3}
              onChange={(e) => setCurrentProduct({...currentProduct, description: e.target.value})}
              className="w-full bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Danh mục</label>
              <select 
                value={currentProduct.category}
                onChange={(e) => setCurrentProduct({...currentProduct, category: e.target.value})}
                className="w-full bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200 appearance-none"
              >
                <option>Chăm sóc da</option>
                <option>Trang điểm</option>
                <option>Nước hoa</option>
                <option>Chăm sóc cơ thể</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Số lượng tồn</label>
              <input 
                type="number" required value={currentProduct.stock}
                onChange={(e) => setCurrentProduct({...currentProduct, stock: Number(e.target.value)})}
                className="w-full bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-widest text-brand-500 ml-4">Nguồn ảnh</label>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-grow flex items-center bg-white rounded-2xl px-6 py-4 border border-dashed border-brand-200">
                <Upload className="w-5 h-5 text-brand-300 mr-4" />
                <input 
                  type="file" accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="text-xs file:hidden cursor-pointer"
                />
              </div>
              <div className="flex items-center text-gray-300 px-4">HOẶC</div>
              <input 
                placeholder="Đường dẫn ảnh..."
                value={currentProduct.imageUrl}
                onChange={(e) => setCurrentProduct({...currentProduct, imageUrl: e.target.value})}
                className="flex-grow bg-white rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-brand-200"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button 
              type="button" onClick={() => setIsEditing(false)}
              className="px-8 py-4 rounded-2xl text-[10px] uppercase font-bold tracking-widest text-gray-500 hover:text-gray-900 transition-colors"
            >
              Quay lại
            </button>
            <button 
              type="submit" disabled={loading}
              className="bg-brand-600 text-white px-10 py-4 rounded-2xl text-[10px] uppercase font-bold tracking-widest shadow-lg shadow-brand-100 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận thay đổi'}
            </button>
          </div>
        </form>
      ) : (
        <div className="overflow-x-auto rounded-[2rem] border border-brand-50">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50 border-b border-brand-100">
              <tr>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Hình ảnh</th>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Tên</th>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Danh mục</th>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Giá</th>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Tồn kho</th>
                <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-brand-50/20 transition-colors">
                  <td className="px-6 py-4">
                    <img src={p.imageUrl} className="w-12 h-12 object-cover rounded-xl" />
                  </td>
                  <td className="px-6 py-4 font-medium">{p.name}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-brand-50 rounded-full font-bold text-brand-600 border border-brand-100">
                      {categoryMap[p.category] || p.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-serif italic text-xs">{formatPrice(p.price)}</td>
                  <td className="px-6 py-4 text-xs font-medium">{p.stock}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-3">
                      <button 
                        onClick={() => { setCurrentProduct(p); setIsEditing(true); }}
                        className="p-2 text-gray-400 hover:text-brand-500 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const statusColors = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-blue-50 text-blue-600 border-blue-100',
    shipping: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  };
  
  const statusLabels = {
    pending: 'Chờ xử lý',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao hàng',
    completed: 'Đã hoàn thành',
  };

  const fetchOrders = async () => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id: string, status: Order['status']) => {
    await updateDoc(doc(db, 'orders', id), { status });
    toast.success('Đã cập nhật trạng thái');
    fetchOrders();
  };

  const deleteOrder = async (id: string) => {
    if (confirm('Xóa hồ sơ đơn hàng này?')) {
      await deleteDoc(doc(db, 'orders', id));
      toast.success('Đã xóa hồ sơ đơn hàng');
      fetchOrders();
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-serif">Luồng đơn hàng</h2>
        <p className="text-xs text-gray-500 mt-1">Theo dõi hành trình của sự lung linh.</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {orders.map(order => (
          <div key={order.id} className="p-8 rounded-[2.5rem] border border-brand-50 bg-white grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Mã đơn hàng</p>
                <p className="text-xs font-mono font-medium truncate mt-1">#{order.id.slice(-8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Khách hàng</p>
                <h4 className="text-sm font-medium mt-1">{order.customerInfo.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{order.customerInfo.phone}</p>
                <p className="text-xs text-gray-400 mt-1 italic">{order.customerInfo.address}</p>
              </div>
            </div>

            <div className="lg:col-span-2">
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-4">Các mục</p>
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs py-2 border-b border-brand-50 last:border-0">
                    <span className="text-gray-600">{item.name} <span className="text-[10px] text-gray-300">×{item.quantity}</span></span>
                    <span className="font-serif italic">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-4">
                  <span className="text-[10px] uppercase font-bold tracking-widest">Tổng cộng</span>
                  <span className="font-medium text-brand-600">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 flex flex-col justify-between items-end">
              <div className={cn("px-4 py-1.5 rounded-full text-[10px] uppercase font-bold tracking-widest border", statusColors[order.status])}>
                {statusLabels[order.status]}
              </div>
              
              <div className="flex flex-wrap gap-2 justify-end">
                {order.status === 'pending' && (
                  <button onClick={() => updateStatus(order.id, 'confirmed')} className="p-2 bg-brand-50 text-brand-500 rounded-xl hover:bg-brand-500 hover:text-white transition-all">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                {order.status === 'confirmed' && (
                  <button onClick={() => updateStatus(order.id, 'shipping')} className="p-2 bg-brand-50 text-brand-500 rounded-xl hover:bg-brand-500 hover:text-white transition-all">
                    <Truck className="w-4 h-4" />
                  </button>
                )}
                {order.status === 'shipping' && (
                  <button onClick={() => updateStatus(order.id, 'completed')} className="p-2 bg-brand-50 text-brand-500 rounded-xl hover:bg-brand-500 hover:text-white transition-all">
                    <PackageCheck className="w-4 h-4" />
                  </button>
                )}
                {order.status !== 'completed' && (
                   <button onClick={() => deleteOrder(order.id)} className="p-2 text-gray-200 hover:text-red-500 transition-colors">
                     <Trash2 className="w-4 h-4" />
                   </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);

  const fetchUsers = async () => {
    const snap = await getDocs(collection(db, 'users'));
    setUsers(snap.docs.map(doc => doc.data() as UserProfile));
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleRole = async (user: UserProfile) => {
    if (user.email === 'nghyn5851@gmail.com') {
      toast.error('Không thể thay đổi quyền của quản trị viên hệ thống.');
      return;
    }
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    await updateDoc(doc(db, 'users', user.uid), { role: newRole });
    toast.success(`${user.email} hiện là ${newRole === 'admin' ? 'Quản trị viên' : 'Người dùng'}`);
    fetchUsers();
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-serif">Vòng tròn cộng đồng</h2>
        <p className="text-xs text-gray-500 mt-1">Quản lý tư cách thành viên và quyền hạn.</p>
      </header>

      <div className="overflow-x-auto rounded-[2rem] border border-brand-50">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50 border-b border-brand-100">
            <tr>
              <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Email</th>
              <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">UID</th>
              <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500">Vai trò</th>
              <th className="px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-500 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-50">
            {users.map(u => (
              <tr key={u.uid} className="hover:bg-brand-50/20 transition-colors">
                <td className="px-6 py-4 font-medium">{u.email}</td>
                <td className="px-6 py-4 font-mono text-[10px] text-gray-400">{u.uid}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "text-[10px] uppercase tracking-widest px-3 py-1 rounded-full font-bold",
                    u.role === 'admin' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
                  )}>
                    {u.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {u.email === 'nghyn5851@gmail.com' ? (
                    <span className="text-[10px] uppercase font-bold tracking-widest text-gray-300 italic">Quản trị viên Hệ thống</span>
                  ) : (
                    <button 
                      onClick={() => toggleRole(u)}
                      className="text-xs font-bold uppercase tracking-widest text-brand-500 hover:text-brand-700 underline underline-offset-4"
                    >
                      Chuyển thành {u.role === 'admin' ? 'Người dùng' : 'Quản trị viên'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
