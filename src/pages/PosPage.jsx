import React from 'react';
import { Coffee, Search, Plus, Minus, ShoppingBag, Utensils, Banknote, QrCode, CreditCard, CheckCircle2 } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { rp, fmtQueue } from '../utils/format.js';

export default function PosPage({
  isAdmin,
  category,
  searchMenu,
  setSearchMenu,
  filteredMenu,
  cart,
  queueCounter,
  orderType,
  setOrderType,
  paymentMethod,
  setPaymentMethod,
  taxRate,
  onOpenProduct,
  onUpdateQty,
  onProcessOrder
}) {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = Math.round(subtotal * (taxRate / 100));
  const grandTotal = subtotal + tax;

  return (
    <section className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch w-full">
      <div className={`${isAdmin ? 'lg:col-span-12' : 'lg:col-span-7 xl:col-span-8'} min-w-0 flex flex-col min-h-0 lg:h-full gap-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <CategoryIcon category={category} className="w-4 h-4 text-[#F97228]" />
              {category === 'Semua' ? 'Semua Menu' : category}
            </h2>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {isAdmin ? 'Tampilan katalog menu aktif (Mode Admin)' : 'Klik menu untuk pilih ukuran, es, gula, & tambah ke pesanan'}
            </p>
          </div>
          <div className="relative w-44 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5" style={{ color: 'var(--muted)' }} />
            <input
              type="text"
              value={searchMenu}
              onChange={(e) => setSearchMenu(e.target.value)}
              placeholder="Cari menu..."
              className="w-full pl-8 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
            />
          </div>
        </div>

        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto no-scrollbar pb-2">
          <div className={`grid grid-cols-2 ${isAdmin ? 'md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' : 'lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'} gap-3.5`}>
          {filteredMenu.map((m) => {
            const qtyInCart = cart.filter((c) => c.id === m.id).reduce((s, c) => s + c.qty, 0);
            return (
              <div
                key={m.id}
                onClick={() => !isAdmin && onOpenProduct(m)}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-transform duration-150 relative ${isAdmin ? '' : 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]'}`}
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1" style={{ background: 'var(--beige-soft)', color: 'var(--forest-text)' }}>
                    <CategoryIcon category={m.category} className="w-3 h-3" />
                    {m.category}
                  </span>
                  {qtyInCart > 0 && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold text-[#F4DDB4]" style={{ background: '#204028' }}>{qtyInCart}</span>}
                </div>
                {m.image ? (
                  <div className="w-full rounded-xl overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                    <img src={m.image} alt={m.name} loading="lazy" decoding="async" className="w-full h-auto max-h-48 object-cover block" />
                  </div>
                ) : (
                  <div className="w-full aspect-[16/10] rounded-xl flex items-center justify-center" style={{ background: 'var(--surface-2)', color: 'var(--forest-text)' }}>
                    <CategoryIcon category={m.category} className="w-8 h-8 opacity-85" />
                  </div>
                )}
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm leading-snug">{m.name}</div>
                    <div className="text-xs font-extrabold tabular-nums mt-1" style={{ color: 'var(--orange)' }}>{rp(m.price)}</div>
                  </div>
                  {!isAdmin && (
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: 'var(--orange)' }}>
                      <Plus className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {!isAdmin && (
      <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border p-4 flex flex-col gap-4 lg:h-full min-h-0 overflow-y-auto no-scrollbar" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex flex-col gap-3 border-b pb-3 shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--beige-soft)', color: 'var(--forest-text)' }}>
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold whitespace-nowrap">Antrean <span style={{ color: 'var(--orange)' }}>#{fmtQueue(queueCounter)}</span></h2>
              <div className="text-[11px] whitespace-nowrap" style={{ color: 'var(--muted)' }}>Pesanan Aktif</div>
            </div>
          </div>
          <div className="relative grid grid-cols-2 w-full rounded-xl border p-1 text-xs" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
            <div
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none ${
                orderType === 'Take Away' ? 'translate-x-full' : 'translate-x-0'
              }`}
              style={{ background: '#204028' }}
            />
            {[
              { id: 'Dine In', label: 'Dine-in', icon: Utensils },
              { id: 'Take Away', label: 'Takeaway', icon: ShoppingBag }
            ].map((t) => {
              const Icon = t.icon;
              const active = orderType === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setOrderType(t.id)}
                  className="relative z-10 px-3 py-1.5 rounded-lg font-semibold cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-300 active:scale-[0.98]"
                  style={{ color: active ? '#F4DDB4' : 'var(--muted)' }}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-2 pr-1 flex flex-col">
          {cart.length === 0 ? (
            <div className="flex-1 min-h-[120px] py-8 text-center text-xs rounded-xl border border-dashed flex flex-col items-center justify-center gap-1.5" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
              <Coffee className="w-5 h-5 opacity-50" />
              <span>Klik menu di kiri untuk menambah pesanan.</span>
            </div>
          ) : (
            cart.map((c) => (
              <div key={c.key} className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border text-xs" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <div className="min-w-0 flex-1">
                  <div className="font-bold truncate">{c.name}</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{c.modifiers}</div>
                  <div className="font-bold tabular-nums mt-0.5" style={{ color: 'var(--orange)' }}>{rp(c.price)}</div>
                </div>
                <div className="flex items-center gap-1.5 border rounded-lg px-2 py-1 shrink-0" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <button onClick={() => onUpdateQty(c.key, -1)} className="w-4 h-4 flex items-center justify-center cursor-pointer"><Minus className="w-3 h-3" /></button>
                  <span className="w-4 text-center font-bold tabular-nums">{c.qty}</span>
                  <button onClick={() => onUpdateQty(c.key, 1)} className="w-4 h-4 flex items-center justify-center cursor-pointer"><Plus className="w-3 h-3" /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t pt-3 space-y-1.5 text-xs" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between" style={{ color: 'var(--muted)' }}>
            <span>Subtotal</span>
            <span className="tabular-nums font-medium">{rp(subtotal)}</span>
          </div>
          <div className="flex justify-between" style={{ color: 'var(--muted)' }}>
            <span>Pajak ({taxRate}%)</span>
            <span className="tabular-nums font-medium">{rp(tax)}</span>
          </div>
          <div className="flex justify-between items-center text-sm font-bold pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
            <span>Total</span>
            <span className="tabular-nums text-base">{rp(grandTotal)}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-xs">
          {[
            { id: 'Tunai', icon: Banknote },
            { id: 'QRIS', icon: QrCode },
            { id: 'Debit', icon: CreditCard }
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className="py-2 rounded-xl border font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                style={paymentMethod === m.id ? { background: 'var(--beige-soft)', borderColor: 'var(--forest-border)', color: 'var(--text)' } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.id}
              </button>
            );
          })}
        </div>

        <button
          onClick={onProcessOrder}
          disabled={cart.length === 0}
          className="w-full py-3 rounded-xl text-white font-bold text-xs hover:opacity-95 active:scale-[0.99] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          style={{ background: 'var(--orange)' }}
        >
          <CheckCircle2 className="w-4 h-4" />
          Proses &amp; Simpan Pesanan
        </button>
      </div>
      )}
    </section>
  );
}
