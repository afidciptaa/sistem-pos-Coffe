import React from 'react';
import { BarChart3, FileSpreadsheet, PlusCircle, TrendingUp, ShoppingBag, Wallet, CreditCard } from 'lucide-react';
import { rp } from '../utils/format.js';

export default function KeuanganPage({ ledger, transactions, financeTab, setFinanceTab, onExportExcel, onOpenExpense }) {
  const salesRows = ledger.filter((l) => l.type === 'in');
  const purchaseRows = ledger.filter((l) => l.type === 'out');
  const totalIncome = salesRows.reduce((s, l) => s + l.amount, 0);
  const totalExpense = purchaseRows.reduce((s, l) => s + l.amount, 0);
  const financeRows = financeTab === 'sales' ? salesRows : financeTab === 'purchases' ? purchaseRows : ledger;

  return (
    <section className="flex-1 min-h-0 flex flex-col gap-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#F97228]" />
            Laporan Keuangan &amp; Pembelian
          </h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Dipisahkan antara pencatatan penjualan (kasir) dan pembelian barang / stok.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onExportExcel} className="px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer hover:opacity-85 flex items-center gap-1.5" style={{ background: 'var(--surface)', borderColor: 'var(--forest-border)', color: 'var(--text)' }}>
            <FileSpreadsheet className="w-4 h-4" style={{ color: 'var(--green)' }} />
            Export Excel
          </button>
          <button onClick={onOpenExpense} className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer flex items-center gap-1.5" style={{ background: 'var(--orange)' }}>
            <PlusCircle className="w-4 h-4" />
            Catat Pembelian Barang
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shrink-0">
        <div className="rounded-2xl border p-4 flex flex-col justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--muted)' }}>
            <span>Penjualan Hari Ini</span>
            <TrendingUp className="w-4 h-4" style={{ color: 'var(--green)' }} />
          </div>
          <div className="text-xl font-extrabold tabular-nums mt-1.5" style={{ color: 'var(--green)' }}>{rp(totalIncome)}</div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>{salesRows.length} transaksi penjualan</div>
        </div>
        <div className="rounded-2xl border p-4 flex flex-col justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--muted)' }}>
            <span>Pembelian Barang &amp; Stok</span>
            <ShoppingBag className="w-4 h-4" style={{ color: 'var(--red)' }} />
          </div>
          <div className="text-xl font-extrabold tabular-nums mt-1.5" style={{ color: 'var(--red)' }}>{rp(totalExpense)}</div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>{purchaseRows.length} catatan pembelian</div>
        </div>
        <div className="rounded-2xl border p-4 flex flex-col justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--muted)' }}>
            <span>Selisih / Laba Bersih</span>
            <Wallet className="w-4 h-4" style={{ color: 'var(--forest-text)' }} />
          </div>
          <div className="text-xl font-extrabold tabular-nums mt-1.5">{rp(totalIncome - totalExpense)}</div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>Penjualan - Pembelian</div>
        </div>
        <div className="rounded-2xl border p-4 space-y-1.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--muted)' }}>
            <span>Metode Pembayaran</span>
            <CreditCard className="w-4 h-4" />
          </div>
          {['Tunai', 'QRIS', 'Debit'].map((m) => (
            <div key={m} className="flex justify-between text-xs">
              <span>{m}</span>
              <span className="tabular-nums font-bold">
                {rp(transactions.filter((t) => t.paymentMethod === m).reduce((s, t) => s + t.total, 0))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs shrink-0">
        {[
          { id: 'sales', label: 'Penjualan (Masuk)' },
          { id: 'purchases', label: 'Pembelian Barang & Stok (Keluar)' },
          { id: 'all', label: 'Semua Mutasi' }
        ].map((ft) => (
          <button
            key={ft.id}
            onClick={() => setFinanceTab(ft.id)}
            className="px-3.5 py-1.5 rounded-xl border font-semibold cursor-pointer"
            style={financeTab === ft.id ? { background: '#204028', color: '#F4DDB4', borderColor: '#204028' } : { background: 'var(--surface)', color: 'var(--muted)', borderColor: 'var(--border)' }}
          >
            {ft.label}
          </button>
        ))}
      </div>

      <div className="lg:flex-1 lg:min-h-0 rounded-2xl border overflow-hidden flex flex-col" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex-1 min-h-0 overflow-auto no-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 z-10 border-b" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>
              <tr>
                <th className="py-3 px-4 font-semibold">Jam</th>
                <th className="py-3 px-4 font-semibold">Jenis</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold">Keterangan</th>
                <th className="py-3 px-4 font-semibold text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {financeRows.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 tabular-nums" style={{ color: 'var(--muted)' }}>{l.time}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={l.type === 'in' ? { background: 'var(--green-soft)', color: 'var(--green)' } : { background: 'var(--red-soft)', color: 'var(--red)' }}>
                      {l.type === 'in' ? 'Penjualan' : 'Pembelian'}
                    </span>
                  </td>
                  <td className="py-3 px-4">{l.category}</td>
                  <td className="py-3 px-4">{l.desc}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums" style={{ color: l.type === 'in' ? 'var(--green)' : 'var(--red)' }}>
                    {l.type === 'in' ? '+' : '-'}{rp(l.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
