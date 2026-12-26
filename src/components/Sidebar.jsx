import React from 'react';
import { Coffee, ClipboardList, BarChart3, PackagePlus, Boxes, Settings, LogOut } from 'lucide-react';
import CategoryIcon from './CategoryIcon.jsx';

export default function Sidebar({
  shopName,
  user,
  isAdmin,
  activeTab,
  setActiveTab,
  category,
  setCategory,
  cartCount,
  prosesCount,
  lowStockCount,
  onLogout
}) {
  const sideBtnStyle = (isActive) =>
    isActive ? { background: '#F4DDB4', color: '#204028' } : { background: 'transparent', color: '#F4DDB4' };

  const sideBtnClass = (isActive) =>
    `group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-all duration-200 active:scale-[0.98] ${
      isActive ? '' : 'hover:translate-x-1 hover:bg-white/10'
    }`;

  return (
    <aside className="w-full sm:w-56 sm:h-full shrink-0 p-3.5 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-y-auto no-scrollbar text-white" style={{ background: '#204028' }}>
      <div className="flex items-center gap-2.5 px-2.5 py-2 mb-2 shrink-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-xs text-[#204028]" style={{ background: '#F4DDB4' }}>
          <Coffee className="w-4 h-4" />
        </div>
        <div>
          <div className="font-bold text-sm leading-tight text-[#F4DDB4]">{shopName}</div>
          <div className="text-[11px] text-[#F4DDB4]/75">{isAdmin ? 'Admin' : 'Kasir'} &bull; {user.username}</div>
        </div>
      </div>

      <div className="flex sm:flex-col gap-1 shrink-0">
        {['Semua', 'Coffee', 'Manual Brew', 'Non-Coffee', 'Pastry & Snack'].map((cat) => {
          const isActive = activeTab === 'pos' && category === cat;
          return (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setActiveTab('pos'); }}
              className={sideBtnClass(isActive)}
              style={sideBtnStyle(isActive)}
            >
              <span className="flex items-center gap-2.5">
                <CategoryIcon category={cat} className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                {cat === 'Semua' ? 'Semua Menu' : cat}
              </span>
              {cat === 'Semua' && cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold text-white" style={{ background: '#F97228' }}>{cartCount}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="hidden sm:block my-2 border-t border-white/15 shrink-0" />

      <div className="flex sm:flex-col gap-1 flex-1">
        <button onClick={() => setActiveTab('rekap')} className={sideBtnClass(activeTab === 'rekap')} style={sideBtnStyle(activeTab === 'rekap')}>
          <span className="flex items-center gap-2.5">
            <ClipboardList className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            Rekap &amp; Antrean
          </span>
          {prosesCount > 0 && <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold text-white" style={{ background: '#F97228' }}>{prosesCount}</span>}
        </button>

        {isAdmin && (
          <>
            <button onClick={() => setActiveTab('keuangan')} className={sideBtnClass(activeTab === 'keuangan')} style={sideBtnStyle(activeTab === 'keuangan')}>
              <span className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                Laporan Keuangan
              </span>
            </button>
            <button onClick={() => setActiveTab('produk')} className={sideBtnClass(activeTab === 'produk')} style={sideBtnStyle(activeTab === 'produk')}>
              <span className="flex items-center gap-2.5">
                <PackagePlus className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                Kelola Produk
              </span>
            </button>
          </>
        )}

        <button onClick={() => setActiveTab('stok')} className={sideBtnClass(activeTab === 'stok')} style={sideBtnStyle(activeTab === 'stok')}>
          <span className="flex items-center gap-2.5">
            <Boxes className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            Stok Bahan
          </span>
          {lowStockCount > 0 && <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold text-white" style={{ background: 'var(--red)' }}>{lowStockCount}</span>}
        </button>

        {isAdmin && (
          <button onClick={() => setActiveTab('settings')} className={sideBtnClass(activeTab === 'settings')} style={sideBtnStyle(activeTab === 'settings')}>
            <span className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
              Settings
            </span>
          </button>
        )}
      </div>

      <div className="hidden sm:flex flex-col gap-1 pt-2 border-t border-white/15 shrink-0">
        <button onClick={onLogout} className="group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F97228] hover:bg-white/10 hover:translate-x-1 active:scale-[0.98] transition-all duration-200 cursor-pointer">
          <LogOut className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
