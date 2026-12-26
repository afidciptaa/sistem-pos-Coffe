import React from 'react';
import { ClipboardList, Printer, CheckCircle2 } from 'lucide-react';
import { rp } from '../utils/format.js';

export default function RekapPage({ transactions, rekapFilter, setRekapFilter, onOpenSticker, onMarkDone }) {
  const filteredRekap = transactions.filter((t) => rekapFilter === 'Semua' || t.status === rekapFilter);

  return (
    <section className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#F97228]" />
            Rekap Transaksi &amp; Antrean
          </h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Pesanan dari kasir otomatis tersimpan di SQLite dan masuk ke antrean barista.</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {['Semua', 'Diproses', 'Selesai'].map((f) => (
            <button
              key={f}
              onClick={() => setRekapFilter(f)}
              className="px-3 py-1.5 rounded-xl border font-semibold cursor-pointer"
              style={rekapFilter === f ? { background: '#204028', color: '#F4DDB4', borderColor: '#204028' } : { background: 'var(--surface)', color: 'var(--muted)', borderColor: 'var(--border)' }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--muted)' }}>
              <tr>
                <th className="py-3 px-4 font-semibold">Antrean</th>
                <th className="py-3 px-4 font-semibold">Jam</th>
                <th className="py-3 px-4 font-semibold">Tipe</th>
                <th className="py-3 px-4 font-semibold">Pesanan &amp; Varian</th>
                <th className="py-3 px-4 font-semibold">Bayar</th>
                <th className="py-3 px-4 font-semibold text-right">Total</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {filteredRekap.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 px-4">
                    <span className="font-bold" style={{ color: 'var(--orange)' }}>{t.queue}</span>
                    <div className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>{t.id}</div>
                  </td>
                  <td className="py-3 px-4 tabular-nums" style={{ color: 'var(--muted)' }}>{t.time}</td>
                  <td className="py-3 px-4 font-medium">{t.orderType}</td>
                  <td className="py-3 px-4 space-y-0.5">
                    {t.items.map((i, idx) => (
                      <div key={idx}><strong>{i.qty}x {i.name}</strong> <span style={{ color: 'var(--muted)' }}>({i.modifiers})</span></div>
                    ))}
                  </td>
                  <td className="py-3 px-4">{t.paymentMethod}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">{rp(t.total)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={t.status === 'Selesai' ? { background: 'var(--green-soft)', color: 'var(--green)' } : { background: 'var(--orange-soft)', color: 'var(--orange)' }}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button onClick={() => onOpenSticker(t)} className="px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer inline-flex items-center gap-1" style={{ borderColor: 'var(--border)' }}>
                      <Printer className="w-3 h-3" /> Stiker
                    </button>
                    {t.status === 'Diproses' && (
                      <button onClick={() => onMarkDone(t.id)} className="px-2.5 py-1 rounded-lg text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1" style={{ background: 'var(--orange)' }}>
                        <CheckCircle2 className="w-3 h-3" /> Selesai
                      </button>
                    )}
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
