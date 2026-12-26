import React from 'react';
import { Settings, Store, Database, UserCheck, Shield } from 'lucide-react';

export default function SettingsPage({ settingsForm, setSettingsForm, dbFilePath, onSaveSettings, onResetDemo, onLogout }) {
  return (
    <section className="space-y-4 w-full">
      <div>
        <h2 className="text-base font-bold flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#F97228]" />
          Pengaturan Sistem (Admin)
        </h2>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>Atur profil kedai, tarif pajak, cetak stiker, dan lokasi file database SQLite.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <form onSubmit={onSaveSettings} className="rounded-2xl border p-4 space-y-3 text-xs" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="font-bold text-sm border-b pb-2 flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
            <Store className="w-4 h-4 text-[#F97228]" />
            Profil Kedai &amp; Pajak
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Nama Kedai</label>
            <input type="text" value={settingsForm.shopName} onChange={(e) => setSettingsForm((s) => ({ ...s, shopName: e.target.value }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
          <div>
            <label className="block font-medium mb-1" style={{ color: 'var(--muted)' }}>Tarif Pajak PB1 (%)</label>
            <input type="number" min="0" max="25" value={settingsForm.taxRate} onChange={(e) => setSettingsForm((s) => ({ ...s, taxRate: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl border" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>
          <label className="flex items-center justify-between pt-1 cursor-pointer">
            <span>Auto-tampil Stiker Cup setelah bayar</span>
            <input type="checkbox" checked={settingsForm.autoSticker} onChange={(e) => setSettingsForm((s) => ({ ...s, autoSticker: e.target.checked }))} className="w-4 h-4 accent-[#204028]" />
          </label>
          <button type="submit" className="w-full py-2.5 rounded-xl text-[#F4DDB4] font-bold cursor-pointer mt-2" style={{ background: '#204028' }}>
            Simpan Pengaturan
          </button>
        </form>

        <div className="rounded-2xl border p-4 space-y-3 text-xs" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="font-bold text-sm border-b pb-2 flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
            <Database className="w-4 h-4 text-[#F97228]" />
            Akun &amp; Database SQLite
          </div>
          <div className="p-2.5 rounded-xl border text-[11px] break-all" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
            <div className="font-bold mb-0.5">Lokasi File SQLite (.db):</div>
            <div style={{ color: 'var(--muted)' }}>{dbFilePath}</div>
          </div>
          <div className="space-y-2">
            <div className="p-2.5 rounded-xl border flex justify-between items-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" style={{ color: 'var(--green)' }} />
                <div>
                  <div className="font-bold">Raka Pratama (raka)</div>
                  <div className="text-[11px]" style={{ color: 'var(--muted)' }}>Kasir / Waiter</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>Kasir</span>
            </div>
            <div className="p-2.5 rounded-xl border flex justify-between items-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" style={{ color: 'var(--orange)' }} />
                <div>
                  <div className="font-bold">Budi Santoso (budi)</div>
                  <div className="text-[11px]" style={{ color: 'var(--muted)' }}>Admin &amp; Keuangan</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: 'var(--beige-soft)', color: 'var(--orange)' }}>Admin</span>
            </div>
          </div>
          <div className="pt-2 flex gap-2">
            <button onClick={onResetDemo} className="flex-1 py-2 rounded-xl border font-semibold cursor-pointer" style={{ borderColor: 'var(--border)' }}>Reset Data Demo</button>
            <button onClick={onLogout} className="flex-1 py-2 rounded-xl text-white font-bold cursor-pointer" style={{ background: 'var(--red)' }}>Keluar / Kunci</button>
          </div>
        </div>
      </div>
    </section>
  );
}
