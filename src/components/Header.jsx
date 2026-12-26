import React from 'react';
import { Store, Receipt, TrendingUp, Sun, Moon, LogOut } from 'lucide-react';
import { rp } from '../utils/format.js';

export default function Header({ shopName, isAdmin, txCount, totalIncome, dark, setDark, onLogout }) {
  return (
    <header className="h-14 border-b px-4 lg:px-6 flex items-center justify-between gap-3 shrink-0" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-2">
        <Store className="w-4 h-4" style={{ color: '#F97228' }} />
        <span className="font-bold text-sm">{shopName} POS</span>
        <span className="text-xs hidden md:inline" style={{ color: 'var(--muted)' }}>&bull; Shift Pagi &bull; SQLite Aktif</span>
      </div>

      <div className="flex items-center gap-2">
        {isAdmin && (
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg border text-xs" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
            <span className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
              <Receipt className="w-3.5 h-3.5" />
              Transaksi: <strong style={{ color: 'var(--text)' }}>{txCount}</strong>
            </span>
            <span style={{ color: 'var(--border)' }}>|</span>
            <span className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
              <TrendingUp className="w-3.5 h-3.5" style={{ color: 'var(--green)' }} />
              Omzet: <strong className="tabular-nums" style={{ color: 'var(--green)' }}>{rp(totalIncome)}</strong>
            </span>
          </div>
        )}
        <button onClick={() => setDark((d) => !d)} className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:opacity-85 flex items-center gap-1.5" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
          {dark ? <Sun className="w-3.5 h-3.5 text-[#F97228]" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{dark ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>
        <button onClick={onLogout} className="sm:hidden px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer flex items-center gap-1" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
