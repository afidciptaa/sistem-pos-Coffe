import React from 'react';
import { Coffee, AlertTriangle, Shield, User, Lock } from 'lucide-react';

export default function LoginScreen({ shopName, loginForm, setLoginForm, loginError, onSubmit }) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2 bg-white overflow-y-auto">
      <div className="relative flex flex-col items-center justify-center p-8 sm:p-12 overflow-hidden" style={{ background: '#204028' }}>
        <div className="w-80 h-80 rounded-full absolute -top-20 -left-20 opacity-15 pointer-events-none" style={{ background: '#F4DDB4' }} />
        <div className="w-64 h-64 rounded-full absolute -bottom-16 -right-16 opacity-10 pointer-events-none" style={{ background: '#F97228' }} />

        <div className="relative z-10 w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center animate-pop-in">
          <img src="./cashier-vector.png" alt="Vektor Kasir POS" className="w-64 sm:w-72 h-auto object-contain" />
        </div>
        <div className="relative z-10 text-center mt-5 max-w-xs">
          <div className="text-sm font-bold text-[#F4DDB4] flex items-center justify-center gap-1.5">
            <Coffee className="w-4 h-4" />
            {shopName} POS Desktop
          </div>
          <p className="text-xs text-[#F4DDB4]/75 mt-1">Kasir cepat, laporan keuangan terpisah &amp; kontrol stok SQLite.</p>
        </div>
      </div>

      <div className="p-8 sm:p-12 lg:p-16 flex items-center justify-center bg-white text-[#1B2E20]">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-6 animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm text-[#F4DDB4]" style={{ background: '#204028' }}>
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight leading-none" style={{ color: '#204028' }}>
                {shopName} <span style={{ color: '#F97228' }}>POS</span>
              </div>
              <div className="text-xs text-[#66786B] mt-1">Akses Sistem Kasir Kedai Kopi</div>
            </div>
          </div>

          {loginError && (
            <div className="p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2" style={{ background: '#FDECEC', color: '#D63B3B' }}>
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {loginError}
            </div>
          )}

          <div className="space-y-4 text-xs pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#66786B] mb-1">Peran Akun</label>
              <div className="relative flex items-center border-b-2" style={{ borderColor: '#E8DEC8' }}>
                <Shield className="w-4 h-4 text-[#66786B] mr-2 shrink-0" />
                <select
                  value={loginForm.role}
                  onChange={(e) => {
                    const role = e.target.value;
                    setLoginForm((f) => ({ ...f, role, username: role === 'Owner' ? 'budi' : 'raka' }));
                  }}
                  className="w-full py-2.5 bg-transparent font-semibold text-[#1B2E20] focus:outline-none"
                >
                  <option value="Kasir">Kasir / Waiter (raka)</option>
                  <option value="Owner">Owner / Admin (budi)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66786B] mb-1">Username</label>
              <div className="relative flex items-center border-b-2" style={{ borderColor: '#E8DEC8' }}>
                <User className="w-4 h-4 text-[#66786B] mr-2 shrink-0" />
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm((f) => ({ ...f, username: e.target.value }))}
                  className="w-full py-2.5 bg-transparent text-[#1B2E20] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66786B] mb-1">Password / PIN</label>
              <div className="relative flex items-center border-b-2" style={{ borderColor: '#E8DEC8' }}>
                <Lock className="w-4 h-4 text-[#66786B] mr-2 shrink-0" />
                <input
                  type="password"
                  value={loginForm.pin}
                  onChange={(e) => setLoginForm((f) => ({ ...f, pin: e.target.value }))}
                  className="w-full py-2.5 bg-transparent text-[#1B2E20] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-[#66786B]">Kasir: <strong>raka / 1234</strong></span>
              <span className="font-medium" style={{ color: '#F97228' }}>Admin: budi / 1234</span>
            </div>
          </div>

          <button type="submit" className="w-full h-11 rounded-full flex items-center overflow-hidden shadow-md hover:opacity-95 active:scale-[0.99] cursor-pointer" style={{ background: '#204028' }}>
            <span className="w-12 h-full flex items-center justify-center text-white shrink-0 font-bold" style={{ background: '#F97228' }}>
              &rarr;
            </span>
            <span className="flex-1 text-center font-bold text-xs tracking-wider uppercase text-[#F4DDB4]">MASUK KE SISTEM</span>
          </button>
        </form>
      </div>
    </div>
  );
}
