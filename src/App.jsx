import React, { useEffect, useMemo, useState } from 'react';
import LoginScreen from './components/LoginScreen.jsx';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import WelcomeBanner from './components/WelcomeBanner.jsx';
import { ModifierModal, StickerModal, ExpenseModal, RestockModal } from './components/Modals.jsx';
import PosPage from './pages/PosPage.jsx';
import RekapPage from './pages/RekapPage.jsx';
import KeuanganPage from './pages/KeuanganPage.jsx';
import ProdukPage from './pages/ProdukPage.jsx';
import StokPage from './pages/StokPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { rp, exportFinanceToExcel } from './utils/format.js';

export default function App() {
  const [dbState, setDbState] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState({ role: 'Kasir', username: 'raka', displayName: 'Raka Pratama' });
  const [loginForm, setLoginForm] = useState({ role: 'Kasir', username: 'raka', pin: '1234' });
  const [loginError, setLoginError] = useState('');

  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState('pos');
  const [category, setCategory] = useState('Semua');
  const [searchMenu, setSearchMenu] = useState('');
  const [orderType, setOrderType] = useState('Dine In');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [cart, setCart] = useState([]);

  const [rekapFilter, setRekapFilter] = useState('Semua');
  const [financeTab, setFinanceTab] = useState('sales');

  const [modModal, setModModal] = useState(null);
  const [stickerTrx, setStickerTrx] = useState(null);
  const [expenseModal, setExpenseModal] = useState(false);
  const [expForm, setExpForm] = useState({ category: 'Restok Bahan', desc: '', amount: '' });
  const [restockModal, setRestockModal] = useState(null);

  const [prodForm, setProdForm] = useState({ name: '', category: 'Coffee', price: '', isDrink: 'true', imageData: '', recipe: { ing_beans: 18, ing_milk: 150 } });
  const [editingProdId, setEditingProdId] = useState(null);
  const [settingsForm, setSettingsForm] = useState({ shopName: 'KopiKita', taxRate: 10, autoSticker: true });
  const [toast, setToast] = useState(null);

  const showToast = (title, msg) => {
    setToast({ title, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const syncFromDb = (nextState) => {
    setDbState(nextState);
    setSettingsForm({
      shopName: nextState.settings.shopName,
      taxRate: nextState.settings.taxRate,
      autoSticker: nextState.settings.autoSticker
    });
  };

  useEffect(() => {
    if (window.posApi) window.posApi.getState().then(syncFromDb);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    const t = setTimeout(() => root.classList.remove('theme-transition'), 480);
    return () => clearTimeout(t);
  }, [dark]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const res = await window.posApi.login(loginForm);
    if (!res.ok) {
      setLoginError(res.error);
      return;
    }
    setUser({ role: res.user.role, username: res.user.username, displayName: res.user.display_name });
    setDark(false);
    setLoggedIn(true);
    setActiveTab('pos');
    setCategory('Semua');
    showToast('Selamat Datang', `Masuk sebagai ${res.user.role === 'Owner' ? 'Admin / Owner' : 'Kasir'} (${res.user.display_name}).`);
  };

  const handleLogout = async () => {
    if (window.posApi?.logout) await window.posApi.logout();
    setLoggedIn(false);
    setCart([]);
  };

  const addItemToCart = (product, price, modifiers, bom, qty = 1) => {
    const key = `${product.id}|${modifiers}`;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === key);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { key, id: product.id, name: product.name, price, modifiers, bom, qty }];
    });
  };

  const openProductAction = (product) => {
    if (!product.isDrink) {
      addItemToCart(product, product.price, 'Standar', product.recipe, 1);
      return;
    }
    setModModal({ product, size: 'Regular', ice: 'Normal Ice', sugar: 'Normal Sugar', oatMilk: false, extraShot: false });
  };

  const confirmModifier = () => {
    if (!modModal) return;
    const { product, size, ice, sugar, oatMilk, extraShot } = modModal;
    const extra = (size === 'Large' ? 5000 : 0) + (oatMilk ? 6000 : 0) + (extraShot ? 5000 : 0);
    const bom = { ...product.recipe };
    if (size === 'Large') {
      bom.ing_cup_l = 1;
      if (bom.ing_beans) bom.ing_beans += 6;
      if (bom.ing_milk) bom.ing_milk += 50;
    } else {
      bom.ing_cup_r = 1;
    }
    if (oatMilk && bom.ing_milk) { bom.ing_oat = bom.ing_milk; delete bom.ing_milk; }
    if (extraShot) bom.ing_beans = (bom.ing_beans || 0) + 18;
    if (bom.ing_aren) {
      if (sugar === 'Less Sugar') bom.ing_aren = Math.round(bom.ing_aren * 0.7);
      if (sugar === 'No Sugar') delete bom.ing_aren;
    }
    const tags = [size, ice, sugar];
    if (oatMilk) tags.push('Oat Milk');
    if (extraShot) tags.push('Extra Shot');
    addItemToCart(product, product.price + extra, tags.join(', '), bom, 1);
    setModModal(null);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) => prev.map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
  };

  const handleProcessOrder = async () => {
    if (cart.length === 0) return;
    const res = await window.posApi.processOrder({ cart, orderType, paymentMethod, cashierName: user.displayName });
    if (!res.ok) { showToast('Stok Bahan Kurang', res.error); return; }
    syncFromDb(res.state);
    setCart([]);
    if (res.state.settings.autoSticker) {
      const trx = res.state.transactions.find((t) => t.id === res.trxId);
      if (trx) setStickerTrx(trx);
    }
    showToast(`Antrean ${res.queue} Tersimpan`, `Kas +${rp(res.total)} & ${res.logPartsCount} bahan baku terpotong di SQLite.`);
  };

  const handleMarkDone = async (trxId) => {
    const res = await window.posApi.markOrderDone(trxId);
    if (res.ok) syncFromDb(res.state);
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    const amount = parseInt(expForm.amount, 10);
    if (!expForm.desc.trim() || !amount || amount <= 0) { showToast('Input Belum Lengkap', 'Isi keterangan dan nominal pembelian.'); return; }
    const res = await window.posApi.addExpense({ ...expForm, amount });
    if (res.ok) {
      syncFromDb(res.state);
      setExpForm({ category: 'Restok Bahan', desc: '', amount: '' });
      setExpenseModal(false);
      showToast('Pembelian Tercatat', `${expForm.desc} (${rp(amount)}) tersimpan di SQLite.`);
    }
  };

  const handleRestock = async (ingId, customQty, customCost) => {
    const payload = customQty ? { ingId, qty: Number(customQty), cost: customCost === '' ? 0 : Number(customCost) } : { ingId };
    const res = await window.posApi.restockIngredient(payload);
    if (res.ok) {
      syncFromDb(res.state);
      showToast('Restok Tercatat', `${res.ing.name} +${res.qty}${res.ing.unit}${res.cost > 0 ? ` (${rp(res.cost)})` : ''}.`);
    }
  };

  const handleSubmitRestockModal = async (e) => {
    e.preventDefault();
    if (!restockModal) return;
    const qty = Number(restockModal.qty);
    if (!qty || qty <= 0) { showToast('Jumlah Tidak Valid', 'Masukkan jumlah stok yang ingin ditambahkan.'); return; }
    await handleRestock(restockModal.ing.id, qty, restockModal.cost);
    setRestockModal(null);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran Foto Terlalu Besar', 'Maksimal ukuran foto produk adalah 2 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 800;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/webp', 0.82);
        const finalData = compressed.startsWith('data:image/webp')
          ? compressed
          : canvas.toDataURL('image/jpeg', 0.82);
        setProdForm((p) => ({ ...p, imageData: finalData }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleStartEditProduct = (m) => {
    setEditingProdId(m.id);
    setProdForm({
      name: m.name,
      category: m.category,
      price: String(m.price),
      isDrink: m.isDrink ? 'true' : 'false',
      imageData: m.image || '',
      recipe: { ...(m.recipe || {}) }
    });
  };

  const handleCancelEditProduct = () => {
    setEditingProdId(null);
    setProdForm({ name: '', category: 'Coffee', price: '', isDrink: 'true', imageData: '', recipe: { ing_beans: 18, ing_milk: 150 } });
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    const price = parseInt(prodForm.price, 10);
    if (!prodForm.name.trim() || !price || price <= 0) { showToast('Data Belum Lengkap', 'Isi nama produk dan harga dengan benar.'); return; }
    const payload = {
      name: prodForm.name.trim(),
      category: prodForm.category,
      price,
      isDrink: prodForm.isDrink === 'true',
      imageData: prodForm.imageData,
      recipe: prodForm.recipe
    };
    const res = editingProdId
      ? await window.posApi.updateProduct({ id: editingProdId, ...payload })
      : await window.posApi.addProduct(payload);
    if (!res.ok) { showToast('Gagal Menyimpan Produk', res.error); return; }
    syncFromDb(res.state);
    showToast(editingProdId ? 'Produk Diperbarui' : 'Produk Ditambahkan', `${prodForm.name} tersimpan ke SQLite.`);
    handleCancelEditProduct();
  };

  const handleAddIngredient = async (payload) => {
    const res = await window.posApi.addIngredient(payload);
    if (!res.ok) { showToast('Gagal Menambah Bahan', res.error); return null; }
    syncFromDb(res.state);
    showToast('Bahan Ditambahkan', `${payload.name} tersimpan ke SQLite.`);
    return res.id;
  };

  const handleDeleteProduct = async (id, name) => {
    const res = await window.posApi.deleteProduct(id);
    if (res.ok) { syncFromDb(res.state); showToast('Produk Dihapus', `${name} dihapus dari menu.`); }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await window.posApi.saveSettings(settingsForm);
    if (res.ok) { syncFromDb(res.state); showToast('Pengaturan Disimpan', `${settingsForm.shopName} • Pajak ${settingsForm.taxRate}% aktif.`); }
  };

  const handleResetDemo = async () => {
    const res = await window.posApi.resetDemo();
    if (res.ok) { syncFromDb(res.state); setCart([]); showToast('Database Direset', 'Data SQLite dikembalikan ke kondisi awal.'); }
  };

  const handleExportExcel = () => {
    if (!dbState) return;
    const filename = exportFinanceToExcel({ ledger: dbState.ledger, financeTab, shopName: dbState.settings.shopName });
    showToast('Export Excel Berhasil', `File ${filename} siap dibuka di Excel.`);
  };

  const filteredMenu = useMemo(() => {
    if (!dbState) return [];
    const q = searchMenu.toLowerCase();
    return dbState.products.filter((m) => (category === 'Semua' || m.category === category) && m.name.toLowerCase().includes(q));
  }, [dbState, category, searchMenu]);

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart]);
  const prosesCount = useMemo(() => (dbState ? dbState.transactions.filter((t) => t.status === 'Diproses').length : 0), [dbState]);
  const lowStockCount = useMemo(() => (dbState ? dbState.ingredients.filter((i) => i.stock <= i.minStock).length : 0), [dbState]);
  const totalIncome = useMemo(() => (dbState ? dbState.ledger.filter((l) => l.type === 'in').reduce((s, l) => s + l.amount, 0) : 0), [dbState]);

  if (!dbState) {
    return <div className="min-h-screen flex items-center justify-center text-sm font-semibold" style={{ background: 'var(--bg)', color: 'var(--text)' }}>Memuat database SQLite...</div>;
  }

  if (!loggedIn) {
    return <LoginScreen shopName={dbState.settings.shopName} loginForm={loginForm} setLoginForm={setLoginForm} loginError={loginError} onSubmit={handleLogin} />;
  }

  const isAdmin = user.role === 'Owner';

  return (
    <div className="h-screen w-full flex flex-col sm:flex-row overflow-hidden">
      <Sidebar
        shopName={dbState.settings.shopName}
        user={user}
        isAdmin={isAdmin}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        category={category}
        setCategory={setCategory}
        cartCount={cartCount}
        prosesCount={prosesCount}
        lowStockCount={lowStockCount}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <Header
          shopName={dbState.settings.shopName}
          isAdmin={isAdmin}
          txCount={dbState.transactions.length}
          totalIncome={totalIncome}
          dark={dark}
          setDark={setDark}
          onLogout={handleLogout}
        />

        <main className={`flex-1 min-h-0 p-4 lg:p-6 w-full flex flex-col overflow-y-auto no-scrollbar ${activeTab === 'pos' || activeTab === 'keuangan' ? 'lg:overflow-hidden' : ''}`}>
          <div className="w-full flex-1 min-h-0 flex flex-col">
            <WelcomeBanner shopName={dbState.settings.shopName} user={user} dark={dark} />
          <div key={activeTab} className="flex-1 min-h-0 flex flex-col animate-fade-up">
          {activeTab === 'pos' && (
            <PosPage
              isAdmin={isAdmin}
              category={category}
              searchMenu={searchMenu}
              setSearchMenu={setSearchMenu}
              filteredMenu={filteredMenu}
              cart={cart}
              queueCounter={dbState.settings.queueCounter}
              orderType={orderType}
              setOrderType={setOrderType}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              taxRate={dbState.settings.taxRate}
              onOpenProduct={openProductAction}
              onUpdateQty={updateCartQty}
              onProcessOrder={handleProcessOrder}
            />
          )}

          {activeTab === 'rekap' && (
            <RekapPage
              transactions={dbState.transactions}
              rekapFilter={rekapFilter}
              setRekapFilter={setRekapFilter}
              onOpenSticker={setStickerTrx}
              onMarkDone={handleMarkDone}
            />
          )}

          {activeTab === 'keuangan' && isAdmin && (
            <KeuanganPage
              ledger={dbState.ledger}
              transactions={dbState.transactions}
              financeTab={financeTab}
              setFinanceTab={setFinanceTab}
              onExportExcel={handleExportExcel}
              onOpenExpense={() => setExpenseModal(true)}
            />
          )}

          {activeTab === 'produk' && isAdmin && (
            <ProdukPage
              products={dbState.products}
              ingredients={dbState.ingredients}
              prodForm={prodForm}
              setProdForm={setProdForm}
              editingId={editingProdId}
              onStartEdit={handleStartEditProduct}
              onCancelEdit={handleCancelEditProduct}
              onImageUpload={handleImageUpload}
              onSubmitProduct={handleSubmitProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddIngredient={handleAddIngredient}
            />
          )}

          {activeTab === 'stok' && (
            <StokPage
              isAdmin={isAdmin}
              ingredients={dbState.ingredients}
              stockLogs={dbState.stockLogs}
              lowStockCount={lowStockCount}
              onQuickRestock={(id) => handleRestock(id)}
              onOpenManualRestock={(m) => setRestockModal({ ing: m, qty: String(m.restockQty), cost: String(m.restockCost) })}
              onAddIngredient={handleAddIngredient}
            />
          )}

          {activeTab === 'settings' && isAdmin && (
            <SettingsPage
              settingsForm={settingsForm}
              setSettingsForm={setSettingsForm}
              dbFilePath={dbState.dbFilePath}
              onSaveSettings={handleSaveSettings}
              onResetDemo={handleResetDemo}
              onLogout={handleLogout}
            />
          )}
          </div>
          </div>
        </main>
      </div>

      <ModifierModal modModal={modModal} setModModal={setModModal} onConfirm={confirmModifier} />
      <StickerModal stickerTrx={stickerTrx} onClose={() => setStickerTrx(null)} />
      <ExpenseModal open={expenseModal} expForm={expForm} setExpForm={setExpForm} onClose={() => setExpenseModal(false)} onSubmit={handleSaveExpense} />
      <RestockModal restockModal={restockModal} setRestockModal={setRestockModal} onSubmit={handleSubmitRestockModal} />

      {toast && (
        <div className="fixed bottom-4 right-4 max-w-sm rounded-xl border p-3.5 text-xs z-50 shadow-lg animate-toast-in" style={{ background: 'var(--surface)', borderColor: '#204028' }}>
          <div className="font-bold" style={{ color: '#F97228' }}>{toast.title}</div>
          <div className="mt-0.5" style={{ color: 'var(--muted)' }}>{toast.msg}</div>
        </div>
      )}
    </div>
  );
}
