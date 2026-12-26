import React, { useState } from 'react';
import { PackagePlus, PlusCircle, Plus, Pencil, Check, X } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { rp } from '../utils/format.js';

export default function ProdukPage({
  products,
  ingredients,
  prodForm,
  setProdForm,
  editingId,
  onStartEdit,
  onCancelEdit,
  onImageUpload,
  onSubmitProduct,
  onDeleteProduct,
  onAddIngredient
}) {
  const [showNewIng, setShowNewIng] = useState(false);
  const [newIng, setNewIng] = useState({ name: '', unit: 'ml', stock: '1000', dose: '20' });
  const ingMap = Object.fromEntries((ingredients || []).map((i) => [i.id, i]));
  const recipe = prodForm.recipe || {};

  const handleQuickAddIng = async () => {
    if (!newIng.name.trim()) return;
    const newId = await onAddIngredient({
      name: newIng.name.trim(),
      unit: newIng.unit,
      stock: Number(newIng.stock) || 0,
      minStock: newIng.unit === 'pcs' ? 5 : 100,
      restockQty: newIng.unit === 'pcs' ? 20 : 500,
      restockCost: 0
    });
    if (newId) {
      const dose = Math.max(1, Number(newIng.dose) || 1);
      setProdForm((p) => ({ ...p, recipe: { ...(p.recipe || {}), [newId]: dose } }));
      setNewIng({ name: '', unit: 'ml', stock: '1000', dose: '20' });
      setShowNewIng(false);
    }
  };

  const toggleIngredient = (ing) => {
    setProdForm((p) => {
      const next = { ...(p.recipe || {}) };
      if (next[ing.id] !== undefined) {
        delete next[ing.id];
      } else {
        next[ing.id] = ing.unit === 'pcs' ? 1 : ing.unit === 'ml' ? 150 : 18;
      }
      return { ...p, recipe: next };
    });
  };

  const updateIngredientAmt = (ingId, val) => {
    setProdForm((p) => ({
      ...p,
      recipe: { ...(p.recipe || {}), [ingId]: Math.max(0, Number(val) || 0) }
    }));
  };
  return (
    <section className="space-y-4 w-full">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <PackagePlus className="w-4 h-4 text-[#F97228]" />
          Kelola Produk &amp; Menu (Admin)
        </h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>Tambah, edit, atau hapus menu beserta foto produknya (maks 2 MB) ke SQLite.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={onSubmitProduct} className="lg:col-span-5 rounded-2xl border p-5 space-y-3.5 text-xs" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="font-bold text-sm border-b pb-2 flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
            <span className="flex items-center gap-2">
              {editingId ? <Pencil className="w-4 h-4 text-[#F97228]" /> : <PlusCircle className="w-4 h-4 text-[#F97228]" />}
              {editingId ? 'Edit Produk' : 'Tambah Item Baru'}
            </span>
            {editingId && (
              <button type="button" onClick={onCancelEdit} className="text-[11px] font-semibold flex items-center gap-1 cursor-pointer" style={{ color: 'var(--muted)' }}>
                <X className="w-3.5 h-3.5" /> Batal
              </button>
            )}
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Nama Produk</label>
            <input type="text" value={prodForm.name} onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))} placeholder="Contoh: Caramel Macchiato" className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Kategori</label>
              <select value={prodForm.category} onChange={(e) => setProdForm((p) => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
                <option value="Coffee">Coffee</option>
                <option value="Manual Brew">Manual Brew</option>
                <option value="Non-Coffee">Non-Coffee</option>
                <option value="Pastry & Snack">Pastry &amp; Snack</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Harga (Rp)</label>
              <input type="number" min="1000" step="500" value={prodForm.price} onChange={(e) => setProdForm((p) => ({ ...p, price: e.target.value }))} placeholder="28000" className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Tipe Menu</label>
            <select value={prodForm.isDrink} onChange={(e) => setProdForm((p) => ({ ...p, isDrink: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
              <option value="true">Minuman (Pakai Varian Es/Gula/Ukuran)</option>
              <option value="false">Makanan / Pastry (Langsung Tambah)</option>
            </select>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block font-medium" style={{ color: 'var(--muted)' }}>Komposisi / Resep Bahan</label>
              <span className="text-[11px]" style={{ color: 'var(--muted)' }}>{Object.keys(recipe).length} dipilih</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(ingredients || []).map((ing) => {
                const checked = recipe[ing.id] !== undefined;
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => toggleIngredient(ing)}
                    className="px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-all duration-150"
                    style={
                      checked
                        ? { background: '#204028', borderColor: '#204028', color: '#F4DDB4' }
                        : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {checked ? <Check className="w-3 h-3 shrink-0" /> : <Plus className="w-3 h-3 shrink-0 opacity-70" />}
                    <span>{ing.name}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowNewIng((s) => !s)}
                className="px-2.5 py-1.5 rounded-xl border border-dashed text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 transition-all duration-150"
                style={{ borderColor: 'var(--orange)', color: 'var(--orange)', background: 'var(--orange-soft)' }}
              >
                {showNewIng ? <X className="w-3 h-3 shrink-0" /> : <Plus className="w-3 h-3 shrink-0" />}
                <span>{showNewIng ? 'Tutup' : 'Bahan Baru'}</span>
              </button>
            </div>
            {showNewIng && (
              <div className="rounded-xl border p-3 space-y-2" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <div className="grid grid-cols-2 gap-2">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[11px] mb-1" style={{ color: 'var(--muted)' }}>Nama Bahan Baru</label>
                    <input
                      type="text"
                      value={newIng.name}
                      onChange={(e) => setNewIng((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Contoh: Lemon / Fresh Milk"
                      className="w-full px-2.5 py-1.5 rounded-lg border"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] mb-1" style={{ color: 'var(--muted)' }}>Satuan</label>
                    <select
                      value={newIng.unit}
                      onChange={(e) => setNewIng((p) => ({ ...p, unit: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    >
                      <option value="ml">ml</option>
                      <option value="gram">gram</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] mb-1" style={{ color: 'var(--muted)' }}>Stok Awal</label>
                    <input
                      type="number"
                      min="0"
                      value={newIng.stock}
                      onChange={(e) => setNewIng((p) => ({ ...p, stock: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border tabular-nums"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] mb-1" style={{ color: 'var(--muted)' }}>Takaran / Porsi</label>
                    <input
                      type="number"
                      min="1"
                      value={newIng.dose}
                      onChange={(e) => setNewIng((p) => ({ ...p, dose: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border tabular-nums"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleQuickAddIng}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-[#F4DDB4] cursor-pointer"
                    style={{ background: '#204028' }}
                  >
                    Simpan &amp; Pakai Bahan
                  </button>
                </div>
              </div>
            )}
            {Object.keys(recipe).length > 0 && (
              <div className="rounded-xl border p-2.5 space-y-1.5" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                {(ingredients || [])
                  .filter((ing) => recipe[ing.id] !== undefined)
                  .map((ing) => (
                    <div key={ing.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg" style={{ background: 'var(--surface)' }}>
                      <span className="font-medium truncate">{ing.name}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min="1"
                          value={recipe[ing.id]}
                          onChange={(e) => updateIngredientAmt(ing.id, e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg border text-right tabular-nums"
                          style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}
                        />
                        <span className="text-[11px] w-8" style={{ color: 'var(--muted)' }}>{ing.unit}</span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Foto Produk (JPG / PNG, Maks 2 MB)</label>
            <input type="file" accept="image/*" onChange={onImageUpload} className="w-full px-3 py-2 rounded-xl border text-xs file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#204028] file:text-[#F4DDB4] cursor-pointer" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }} />
            {prodForm.imageData && (
              <div className="mt-2 flex items-center justify-between gap-3 p-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-3">
                  <img src={prodForm.imageData} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                  <span className="text-[11px]" style={{ color: 'var(--muted)' }}>Foto siap disimpan</span>
                </div>
                <button type="button" onClick={() => setProdForm((p) => ({ ...p, imageData: '' }))} className="text-[11px] font-semibold cursor-pointer" style={{ color: 'var(--red)' }}>Hapus Foto</button>
              </div>
            )}
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold cursor-pointer flex items-center justify-center gap-1.5" style={{ background: editingId ? '#204028' : 'var(--orange)', color: editingId ? '#F4DDB4' : '#FFFFFF' }}>
            {editingId ? <><Check className="w-4 h-4" /> Simpan Perubahan</> : <><Plus className="w-4 h-4" /> Simpan ke SQLite</>}
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="px-4 py-3 border-b font-semibold text-xs" style={{ borderColor: 'var(--border)' }}>Daftar Produk Aktif</div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>
                <tr>
                  <th className="py-3 px-4 font-semibold">Produk</th>
                  <th className="py-3 px-4 font-semibold">Kategori</th>
                  <th className="py-3 px-4 font-semibold text-right">Harga</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {products.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4 flex items-center gap-2.5">
                      {m.image ? (
                        <img src={m.image} alt={m.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--beige-soft)', color: 'var(--forest-text)' }}>
                          <CategoryIcon category={m.category} className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold">{m.name}</div>
                        <div className="text-[11px] truncate max-w-[220px]" style={{ color: 'var(--muted)' }}>
                          {Object.entries(m.recipe || {})
                            .map(([id, amt]) => `${ingMap[id]?.name || id} ${amt}${ingMap[id]?.unit || ''}`)
                            .join(', ') || '-'}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap" style={{ color: 'var(--muted)' }}>{m.category}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap">{rp(m.price)}</td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button onClick={() => onStartEdit(m)} className="px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer inline-flex items-center gap-1" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => onDeleteProduct(m.id, m.name)} className="px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--red)' }}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
