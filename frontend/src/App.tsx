import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

interface Category { id: number; name: string; }
interface Product { id: number; name: string; price: number; imageUrl: string; category: Category; }
interface Order { id: number; customerEmail: string; orderDate: string; products: Product[]; }

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'favorites' | 'cart'>('home');
  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [catName, setCatName] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [selectedCatId, setSelectedCatId] = useState<number | string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleAuth = async () => {
    try {
      const endpoint = authMode === 'signin' ? '/signin' : '/signup';
      const payload = authMode === 'signup'
        ? { email, password, role: isAdminSignup ? 'admin' : 'user' }
        : { email, password };
      const res = await axios.post(`http://localhost:3000/auth${endpoint}`, payload);

      if (authMode === 'signin') {
        setToken(res.data.access_token);
        setUserEmail(res.data.email);
        setUserRole(res.data.role);
        if (res.data.role === 'admin') setShowAdmin(true);
      } else {
        alert("Kayıt Başarılı! Giriş yapabilirsin.");
        setAuthMode('signin');
      }
    } catch (e) { alert("Hata! Bilgileri kontrol et."); }
  };

  const fetchData = async () => {
    try {
      const [catRes, prodRes, orderRes] = await Promise.all([
        axios.get('http://localhost:3000/categories'),
        axios.get('http://localhost:3000/products'),
        axios.get('http://localhost:3000/orders')
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
      setOrders(orderRes.data);
    } catch (e) { console.error(e); }
  };

  const addCategory = async () => {
    if (!catName) return;
    await axios.post('http://localhost:3000/categories', { name: catName });
    setCatName(""); fetchData();
  };

  const deleteCategory = async (id: number) => {
    if (!confirm("Kategoriyi silmek istediğine emin misin?")) return;
    await axios.delete(`http://localhost:3000/categories/${id}`);
    fetchData();
  };

  const saveProduct = async () => {
    if (!prodName || !selectedCatId) return alert("Eksik bilgi!");
    if (editingProduct) {
      await axios.put(`http://localhost:3000/products/${editingProduct.id}`, {
        name: prodName,
        price: prodPrice,
        categoryId: selectedCatId
      });
      setEditingProduct(null);
    }
    else {
      const formData = new FormData();
      formData.append('name', prodName);
      formData.append('price', prodPrice);
      formData.append('categoryId', selectedCatId.toString());
      if (selectedFile) formData.append('file', selectedFile);

      await axios.post('http://localhost:3000/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }

    setProdName(""); setProdPrice(""); setSelectedCatId(""); setSelectedFile(null);
    fetchData();
  };

  const deleteProduct = async (id: number) => {
    if (!confirm("Ürünü silmek istiyor musun?")) return;
    await axios.delete(`http://localhost:3000/products/${id}`);
    fetchData();
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdPrice(p.price.toString());
    setSelectedCatId(p.category.id);
    window.scrollTo(0, 0);
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setProdName(""); setProdPrice(""); setSelectedCatId("");
  };


  const toggleCart = async (productId: number) => {
    const existingOrder = orders.find(o => o.customerEmail === userEmail && o.products.some(p => p.id === productId));
    try {
      if (existingOrder) await axios.delete(`http://localhost:3000/orders/${existingOrder.id}`);
      else await axios.post('http://localhost:3000/orders', { email: userEmail, productIds: [productId] });
      fetchData();
    } catch (e) { console.error(e); }
  };

  const toggleFavorite = (id: number) => {
    if (favorites.includes(id)) setFavorites(favorites.filter(fid => fid !== id));
    else setFavorites([...favorites, id]);
  };

  const favoriteProducts = products.filter(p => favorites.includes(p.id));
  const myCartItems = orders.filter(o => o.customerEmail === userEmail).map(o => ({ orderId: o.id, product: o.products[0] })).filter(item => item.product);
  const totalCartPrice = myCartItems.reduce((acc, item) => acc + Number(item.product.price), 0);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category?.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <h2 style={{ color: '#ff5722' }}>ParaBol Giriş</h2>
          <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
          <input type="password" placeholder="Şifre" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
          {authMode === 'signup' && <label><input type="checkbox" checked={isAdminSignup} onChange={e => setIsAdminSignup(e.target.checked)} /> Admin Hesabı</label>}
          <button onClick={handleAuth} style={{ width: '100%', padding: '10px', background: '#333', color: 'white', border: 'none', marginTop: '10px' }}>
            {authMode === 'signin' ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
          <p onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')} style={{ cursor: 'pointer', marginTop: '10px' }}>Hesap Oluştur / Giriş Yap</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div className="brand-title" onClick={() => setActiveTab('home')}>ParaBol</div>
        <div className="search-container" style={{ visibility: activeTab === 'home' ? 'visible' : 'hidden' }}>
          <input className="search-input" placeholder="Ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="nav-menu">
          <div className="nav-item" onClick={() => setActiveTab('home')}>🏠 Anasayfa</div>
          <div className="nav-item" onClick={() => setActiveTab('favorites')}>❤️ Favoriler ({favorites.length})</div>
          <div className="nav-item" onClick={() => setActiveTab('cart')}>🛒 Sepet ({myCartItems.length})</div>
          {userRole === 'admin' && <div className="nav-item" onClick={() => { setActiveTab('home'); setShowAdmin(!showAdmin); }}>⚙️ Yönetim</div>}
          <div className="nav-item" onClick={() => { setToken(null); setUserRole(""); }} style={{ color: 'red' }}>🚪 Çıkış</div>
        </div>
      </div>

      <div className="container" style={{ marginBottom: activeTab === 'cart' ? '100px' : '20px' }}>

        {activeTab === 'home' && userRole === 'admin' && showAdmin && (
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #ddd', borderLeft: '5px solid #ff5722' }}>
            <h3 style={{ marginTop: 0 }}>🛠️ Yönetici Paneli</h3>
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
              <h4>Kategoriler</h4>
              <div style={{ display: 'flex', gap: '5px', marginBottom: '10px' }}>
                <input value={catName} onChange={e => setCatName(e.target.value)} placeholder="Yeni Kategori Adı" style={{ padding: '5px' }} />
                <button onClick={addCategory}>Ekle</button>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {categories.map(c => (
                  <span key={c.id} style={{ background: '#eee', padding: '5px 10px', borderRadius: '15px', fontSize: '12px' }}>
                    {c.name} <span onClick={() => deleteCategory(c.id)} style={{ color: 'red', cursor: 'pointer', marginLeft: '5px', fontWeight: 'bold' }}>X</span>
                  </span>
                ))}
              </div>
            </div>

            <div style={{ background: editingProduct ? '#fff8e1' : 'transparent', padding: editingProduct ? '10px' : '0', borderRadius: '8px' }}>
              <h4>{editingProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}</h4>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input value={prodName} onChange={e => setProdName(e.target.value)} placeholder="Ürün Adı" style={{ padding: '8px' }} />
                <input value={prodPrice} onChange={e => setProdPrice(e.target.value)} placeholder="Fiyat" type="number" style={{ padding: '8px' }} />

                {!editingProduct && (
                  <input type="file" onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)} style={{ fontSize: '12px' }} />
                )}

                <select value={selectedCatId} onChange={e => setSelectedCatId(e.target.value)} style={{ padding: '8px' }}>
                  <option value="">Kategori Seç</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>

                <button onClick={saveProduct} style={{ background: editingProduct ? '#fbc02d' : '#ff5722', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>
                  {editingProduct ? 'Güncelle' : 'Ürün Ekle'}
                </button>
                {editingProduct && <button onClick={cancelEdit} style={{ cursor: 'pointer' }}>İptal</button>}
              </div>
            </div>

            <div style={{ marginTop: '20px', maxHeight: '200px', overflowY: 'auto', border: '1px solid #eee' }}>
              <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9f9f9', textAlign: 'left' }}>
                    <th style={{ padding: '5px' }}>ID</th>
                    <th style={{ padding: '5px' }}>Ürün Adı</th>
                    <th style={{ padding: '5px' }}>Fiyat</th>
                    <th style={{ padding: '5px' }}>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '5px' }}>#{p.id}</td>
                      <td style={{ padding: '5px' }}>{p.name}</td>
                      <td style={{ padding: '5px' }}>{p.price} ₺</td>
                      <td style={{ padding: '5px' }}>
                        <button onClick={() => startEdit(p)} style={{ marginRight: '5px', cursor: 'pointer' }}>✏️</button>
                        <button onClick={() => deleteProduct(p.id)} style={{ color: 'red', cursor: 'pointer' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {activeTab === 'home' && (
          <div className="product-list">
            {filteredProducts.map(p => (<ProductCard key={p.id} p={p} favorites={favorites} orders={orders} userEmail={userEmail} toggleFavorite={toggleFavorite} toggleCart={toggleCart} />))}
          </div>
        )}
        {activeTab === 'favorites' && (
          <div className="product-list">
            {favoriteProducts.map(p => (<ProductCard key={p.id} p={p} favorites={favorites} orders={orders} userEmail={userEmail} toggleFavorite={toggleFavorite} toggleCart={toggleCart} />))}
          </div>
        )}
        {activeTab === 'cart' && (
          <div className="product-list">
            {myCartItems.map(item => (<ProductCard key={item.orderId} p={item.product} favorites={favorites} orders={orders} userEmail={userEmail} toggleFavorite={toggleFavorite} toggleCart={toggleCart} />))}
          </div>
        )}
      </div>

      {activeTab === 'cart' && myCartItems.length > 0 && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', background: 'white', padding: '20px', boxShadow: '0 -4px 10px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Toplam: <span style={{ color: '#ff5722' }}>{totalCartPrice.toLocaleString('tr-TR')} ₺</span></div>
          <button style={{ background: '#ff5722', color: 'white', padding: '15px 40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }} onClick={() => alert("Sipariş alındı!")}>Sepeti Onayla</button>
        </div>
      )}
    </div>
  );
}

const ProductCard = ({ p, favorites, orders, userEmail, toggleFavorite, toggleCart }: any) => {
  const isInCart = orders.some((o: any) => o.customerEmail === userEmail && o.products.some((prod: any) => prod.id === p.id));
  return (
    <div className="product-card">
      <div className="product-left">
        <img src={p.imageUrl} alt={p.name} className="product-thumb" />
        <div className="product-info"><h4>{p.name}</h4><span className="product-category">{p.category?.name}</span></div>
      </div>
      <div className="product-right">
        <div className="price-tag">{p.price.toLocaleString('tr-TR')} ₺</div>
        <div className="action-buttons">
          <button className={`btn-action btn-fav ${favorites.includes(p.id) ? 'active' : ''}`} onClick={() => toggleFavorite(p.id)}>
            <span>{favorites.includes(p.id) ? '❤️' : '🤍'}</span>
          </button>
          <button className="btn-action btn-cart" onClick={() => toggleCart(p.id)} style={{ background: isInCart ? '#ffebee' : '#333', color: isInCart ? '#d32f2f' : 'white', border: isInCart ? '1px solid #d32f2f' : 'none' }}>
            <span>{isInCart ? '🗑️' : '🛒'}</span> {isInCart ? 'Çıkar' : 'Ekle'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;