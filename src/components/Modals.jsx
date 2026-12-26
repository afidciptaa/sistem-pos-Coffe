import React from 'react';
import { rp } from '../utils/format.js';

export function ModifierModal({ modModal, setModModal, onConfirm }) {
  if (!modModal) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="rounded-2xl border max-w-md w-full p-5 space-y-4 animate-pop-in" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-start justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="font-bold text-sm">{modModal.product.name}</h3>
            <p className="text-xs font-semibold tabular-nums mt-0.5" style={{ color: 'var(--orange)' }}>Harga dasar: {rp(modModal.product.price)}</p>
          </div>
          <button onClick={() => setModModal(null)} className="text-base cursor-pointer px-1" style={{ color: 'var(--muted)' }}>&times;</button>
        </div>
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1.5" style={{ color: 'var(--muted)' }}>Ukuran</label>
            <div className="grid grid-cols-2 gap-2">
              {[{ k: 'Regular', l: 'Regular (+0)' }, { k: 'Large', l: 'Large (+5rb)' }].map((s) => (
                <button key={s.k} onClick={() => setModModal((m) => ({ ...m, size: s.k }))} className="py-1.5 px-2 rounded-xl border text-center cursor-pointer" style={modModal.size === s.k ? { background: 'var(--orange-soft)', borderColor: 'var(--orange)', color: 'var(--orange)', fontWeight: 700 } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>{s.l}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1.5" style={{ color: 'var(--muted)' }}>Es</label>
            <div className="grid grid-cols-4 gap-1.5">
              {['Normal Ice', 'Less Ice', 'No Ice', 'Hot'].map((i) => (
                <button key={i} onClick={() => setModModal((m) => ({ ...m, ice: i }))} className="py-1.5 px-1.5 rounded-xl border text-center cursor-pointer" style={modModal.ice === i ? { background: 'var(--orange-soft)', borderColor: 'var(--orange)', color: 'var(--orange)', fontWeight: 700 } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>{i}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1.5" style={{ color: 'var(--muted)' }}>Gula</label>
            <div className="grid grid-cols-3 gap-2">
              {['Normal Sugar', 'Less Sugar', 'No Sugar'].map((sg) => (
                <button key={sg} onClick={() => setModModal((m) => ({ ...m, sugar: sg }))} className="py-1.5 px-2 rounded-xl border text-center cursor-pointer" style={modModal.sugar === sg ? { background: 'var(--orange-soft)', borderColor: 'var(--orange)', color: 'var(--orange)', fontWeight: 700 } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>{sg}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1.5" style={{ color: 'var(--muted)' }}>Tambahan</label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setModModal((m) => ({ ...m, oatMilk: !m.oatMilk }))} className="py-1.5 px-2 rounded-xl border text-center cursor-pointer" style={modModal.oatMilk ? { background: 'var(--orange-soft)', borderColor: 'var(--orange)', color: 'var(--orange)', fontWeight: 700 } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>Oat Milk (+6rb)</button>
              <button onClick={() => setModModal((m) => ({ ...m, extraShot: !m.extraShot }))} className="py-1.5 px-2 rounded-xl border text-center cursor-pointer" style={modModal.extraShot ? { background: 'var(--orange-soft)', borderColor: 'var(--orange)', color: 'var(--orange)', fontWeight: 700 } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>Extra Shot (+5rb)</button>
            </div>
          </div>
        </div>
        <div className="pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <div className="text-[11px]" style={{ color: 'var(--muted)' }}>Harga</div>
            <div className="text-sm font-bold tabular-nums">
              {rp(modModal.product.price + (modModal.size === 'Large' ? 5000 : 0) + (modModal.oatMilk ? 6000 : 0) + (modModal.extraShot ? 5000 : 0))}
            </div>
          </div>
          <button onClick={onConfirm} className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer" style={{ background: 'var(--orange)' }}>Tambah ke Pesanan</button>
        </div>
      </div>
    </div>
  );
}

export function StickerModal({ stickerTrx, onClose }) {
  if (!stickerTrx) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="rounded-2xl border max-w-sm w-full p-5 space-y-4 animate-pop-in" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Label Stiker Cup</h3>
          <button onClick={onClose} className="text-base cursor-pointer px-1" style={{ color: 'var(--muted)' }}>&times;</button>
        </div>
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {stickerTrx.items.map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-dashed text-xs space-y-1" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
              <div className="flex justify-between font-bold border-b pb-1" style={{ borderColor: 'var(--border)' }}>
                <span style={{ color: 'var(--orange)' }}>Antrean {stickerTrx.queue}</span>
                <span className="tabular-nums" style={{ color: 'var(--muted)' }}>{stickerTrx.time}</span>
              </div>
              <div className="font-bold">{item.qty}x {item.name}</div>
              <div style={{ color: 'var(--muted)' }}>{item.modifiers}</div>
              <div className="text-[11px] flex justify-between pt-0.5" style={{ color: 'var(--muted)' }}>
                <span>{stickerTrx.orderType}</span>
                <span>Cup {idx + 1}/{stickerTrx.items.length}</span>
              </div>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="w-full py-2.5 rounded-xl text-[#F4DDB4] text-xs font-bold cursor-pointer" style={{ background: '#204028' }}>Tutup</button>
      </div>
    </div>
  );
}

export function ExpenseModal({ open, expForm, setExpForm, onClose, onSubmit }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form onSubmit={onSubmit} className="rounded-2xl border max-w-md w-full p-5 space-y-4 animate-pop-in" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Catat Pembelian Barang / Stok</h3>
          <button type="button" onClick={onClose} className="text-base cursor-pointer px-1" style={{ color: 'var(--muted)' }}>&times;</button>
        </div>
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Kategori</label>
            <select value={expForm.category} onChange={(e) => setExpForm((f) => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
              <option value="Restok Bahan">Pembelian Bahan Baku</option>
              <option value="Perlengkapan">Pembelian Perlengkapan</option>
              <option value="Operasional">Biaya Operasional</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Keterangan</label>
            <input type="text" value={expForm.desc} onChange={(e) => setExpForm((f) => ({ ...f, desc: e.target.value }))} placeholder="Contoh: Beli Susu UHT 6 Liter" className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Nominal (Rp)</label>
            <input type="number" min="1000" step="500" value={expForm.amount} onChange={(e) => setExpForm((f) => ({ ...f, amount: e.target.value }))} placeholder="120000" className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer" style={{ borderColor: 'var(--border)' }}>Batal</button>
          <button type="submit" className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer" style={{ background: 'var(--orange)' }}>Simpan</button>
        </div>
      </form>
    </div>
  );
}

export function RestockModal({ restockModal, setRestockModal, onSubmit }) {
  if (!restockModal) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form onSubmit={onSubmit} className="rounded-2xl border max-w-md w-full p-5 space-y-4 animate-pop-in" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="font-bold text-sm">Restok Bahan: {restockModal.ing.name}</h3>
            <p className="text-[11px]" style={{ color: 'var(--muted)' }}>Stok saat ini: {restockModal.ing.stock} {restockModal.ing.unit}</p>
          </div>
          <button type="button" onClick={() => setRestockModal(null)} className="text-base cursor-pointer px-1" style={{ color: 'var(--muted)' }}>&times;</button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1.5" style={{ color: 'var(--muted)' }}>Opsi Cepat</label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((mult) => {
                const q = restockModal.ing.restockQty * mult;
                const c = restockModal.ing.restockCost * mult;
                return (
                  <button
                    type="button"
                    key={mult}
                    onClick={() => setRestockModal((r) => ({ ...r, qty: String(q), cost: String(c) }))}
                    className="py-1.5 px-2 rounded-xl border font-semibold cursor-pointer"
                    style={Number(restockModal.qty) === q ? { background: 'var(--beige-soft)', borderColor: 'var(--forest-border)', color: 'var(--forest-text)' } : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}
                  >
                    +{q} {restockModal.ing.unit}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Jumlah Tambah Manual ({restockModal.ing.unit})</label>
            <input type="number" min="1" value={restockModal.qty} onChange={(e) => setRestockModal((r) => ({ ...r, qty: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>

          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Biaya Pembelian (Rp) — 0 jika tanpa catatan kas</label>
            <input type="number" min="0" step="500" value={restockModal.cost} onChange={(e) => setRestockModal((r) => ({ ...r, cost: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => setRestockModal(null)} className="px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer" style={{ borderColor: 'var(--border)' }}>Batal</button>
          <button type="submit" className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer" style={{ background: 'var(--orange)' }}>Simpan Restok</button>
        </div>
      </form>
    </div>
  );
}
