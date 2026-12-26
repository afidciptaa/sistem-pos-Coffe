import React, { useState } from 'react';
import { Boxes, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Plus, X } from 'lucide-react';

export default function StokPage({ isAdmin, ingredients, stockLogs, lowStockCount, onQuickRestock, onOpenManualRestock, onAddIngredient }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newIng, setNewIng] = useState({ name: '', unit: 'gram', stock: '', minStock: '100', restockQty: '500', restockCost: '50000' });

  const handleSaveIng = async (e) => {
    e.preventDefault();
    const ok = await onAddIngredient(newIng);
    if (ok) {
      setNewIng({ name: '', unit: 'gram', stock: '', minStock: '100', restockQty: '500', restockCost: '50000' });
      setShowAdd(false);
    }
  };
  return (
    <section className="space-y-4 w-full">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <Boxes className="w-4 h-4 text-[#F97228]" />
          Manajemen Stok Bahan Baku
        </h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>Stok bahan berkurang otomatis sesuai resep saat pesanan diproses.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border p-3.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
            <span>Total Bahan</span>
            <Boxes className="w-4 h-4" />
          </div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5">{ingredients.length}</div>
        </div>
        <div className="rounded-2xl border p-3.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
            <span>Stok Aman</span>
            <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--green)' }} />
          </div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--green)' }}>
            {ingredients.filter((m) => m.stock > m.minStock).length}
          </div>
        </div>
        <div className="rounded-2xl border p-3.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
            <span>Menipis</span>
            <AlertTriangle className="w-4 h-4" style={{ color: 'var(--orange)' }} />
          </div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--orange)' }}>{lowStockCount}</div>
        </div>
        <div className="rounded-2xl border p-3.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
            <span>Habis</span>
            <XCircle className="w-4 h-4" style={{ color: 'var(--red)' }} />
          </div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5" style={{ color: 'var(--red)' }}>
            {ingredients.filter((m) => m.stock <= 0).length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 rounded-2xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="px-4 py-3 border-b font-semibold text-xs flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
            <span>Daftar Stok Bahan</span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdd((s) => !s)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 text-white"
                style={{ background: showAdd ? 'var(--muted)' : 'var(--orange)' }}
              >
                {showAdd ? <><X className="w-3 h-3" /> Tutup</> : <><Plus className="w-3 h-3" /> Tambah Bahan</>}
              </button>
            )}
          </div>
          {showAdd && isAdmin && (
            <form onSubmit={handleSaveIng} className="p-4 border-b grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
              <div className="col-span-2 sm:col-span-2">
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>Nama Bahan</label>
                <input type="text" required value={newIng.name} onChange={(e) => setNewIng((p) => ({ ...p, name: e.target.value }))} placeholder="Contoh: Biji Kopi Robusta" className="w-full px-3 py-1.5 rounded-lg border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>Satuan</label>
                <select value={newIng.unit} onChange={(e) => setNewIng((p) => ({ ...p, unit: e.target.value }))} className="w-full px-3 py-1.5 rounded-lg border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <option value="gram">gram</option>
                  <option value="ml">ml</option>
                  <option value="pcs">pcs</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>Stok Awal</label>
                <input type="number" min="0" required value={newIng.stock} onChange={(e) => setNewIng((p) => ({ ...p, stock: e.target.value }))} placeholder="1000" className="w-full px-3 py-1.5 rounded-lg border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>Batas Min</label>
                <input type="number" min="0" required value={newIng.minStock} onChange={(e) => setNewIng((p) => ({ ...p, minStock: e.target.value }))} className="w-full px-3 py-1.5 rounded-lg border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--muted)' }}>Takaran Restok Cepat</label>
                <input type="number" min="1" required value={newIng.restockQty} onChange={(e) => setNewIng((p) => ({ ...p, restockQty: e.target.value }))} className="w-full px-3 py-1.5 rounded-lg border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </div>
              <div className="col-span-2 sm:col-span-3 flex justify-end pt-1">
                <button type="submit" className="px-4 py-1.5 rounded-lg font-bold text-[#F4DDB4] cursor-pointer" style={{ background: '#204028' }}>Simpan Bahan</button>
              </div>
            </form>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>
                <tr>
                  <th className="py-3 px-4 font-semibold">Nama Bahan</th>
                  <th className="py-3 px-4 font-semibold">Sisa Stok</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Restok</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {ingredients.map((m) => {
                  const pct = Math.min(100, Math.round((m.stock / m.maxStock) * 100));
                  const status = m.stock <= 0 ? 'Habis' : m.stock <= m.minStock ? 'Menipis' : 'Aman';
                  const barColor = m.stock <= 0 ? 'var(--red)' : m.stock <= m.minStock ? 'var(--orange)' : 'var(--green)';
                  const badgeStyle = m.stock <= 0 ? { background: 'var(--red-soft)', color: 'var(--red)' } : m.stock <= m.minStock ? { background: 'var(--orange-soft)', color: 'var(--orange)' } : { background: 'var(--green-soft)', color: 'var(--green)' };
                  return (
                    <tr key={m.id}>
                      <td className="py-3 px-4 font-semibold">{m.name}</td>
                      <td className="py-3 px-4 w-44">
                        <div className="flex justify-between text-[11px] tabular-nums mb-1">
                          <span className="font-bold">{m.stock} {m.unit}</span>
                          <span style={{ color: 'var(--muted)' }}>Min {m.minStock}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: barColor }} />
                        </div>
                      </td>
                      <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={badgeStyle}>{status}</span></td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button onClick={() => onQuickRestock(m.id)} className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                          <RefreshCw className="w-3 h-3" /> +{m.restockQty}{m.unit}
                        </button>
                        <button
                          onClick={() => onOpenManualRestock(m)}
                          className="px-2.5 py-1 rounded-lg text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                          style={{ background: '#204028', color: '#F4DDB4' }}
                        >
                          <Plus className="w-3 h-3" /> Manual
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="px-4 py-3 border-b font-semibold text-xs" style={{ borderColor: 'var(--border)' }}>Log Mutasi Stok</div>
          <div className="divide-y max-h-[420px] overflow-y-auto text-xs" style={{ borderColor: 'var(--border)' }}>
            {stockLogs.map((log) => (
              <div key={log.id} className="p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold" style={log.type === 'in' ? { background: 'var(--green-soft)', color: 'var(--green)' } : { background: 'var(--orange-soft)', color: 'var(--orange)' }}>{log.ref}</span>
                  <span className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>{log.time}</span>
                </div>
                <div className="leading-relaxed">{log.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
