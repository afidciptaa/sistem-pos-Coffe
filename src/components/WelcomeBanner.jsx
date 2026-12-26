import React, { useEffect, useState } from 'react';
import { Clock, Calendar, Sparkles } from 'lucide-react';

function getGreetingInfo(hour) {
  if (hour >= 4 && hour < 11) return { greeting: 'Good morning', shift: 'Shift Pagi' };
  if (hour >= 11 && hour < 15) return { greeting: 'Good afternoon', shift: 'Shift Siang' };
  if (hour >= 15 && hour < 18) return { greeting: 'Good evening', shift: 'Shift Sore' };
  return { greeting: 'Good night', shift: 'Shift Malam' };
}

export default function WelcomeBanner({ shopName, user, dark }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { greeting, shift } = getGreetingInfo(now.getHours());
  const timeStr = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\./g, ':');

  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <section
      className="relative overflow-hidden rounded-2xl border mb-5 min-h-[196px] shrink-0 flex items-center"
      style={{
        backgroundColor: dark ? '#131614' : '#204028',
        borderColor: dark ? 'var(--border)' : '#18321F'
      }}
    >
      {/* Background illustration for Dark & Light Mode */}
      <div className="hidden md:block absolute inset-y-0 right-0 w-[560px] xl:w-[620px] max-w-[62%] h-full pointer-events-none select-none">
        <img
          src={dark ? './welcome-dark.webp' : './welcome-light.webp'}
          alt="Coffee Shop Illustration"
          className="h-full w-full object-cover block"
          style={{
            objectPosition: '100% 30%',
            ...(dark ? {} : { filter: 'brightness(0.86) contrast(1.04)' })
          }}
        />
        <div
          className="absolute inset-y-0 left-0 w-40 pointer-events-none"
          style={{
            background: dark
              ? 'linear-gradient(90deg, #131614 0%, rgba(19, 22, 20, 0.85) 45%, rgba(19, 22, 20, 0) 100%)'
              : 'linear-gradient(90deg, #204028 0%, rgba(32, 64, 40, 0.85) 45%, rgba(32, 64, 40, 0) 100%)'
          }}
        />
      </div>

      <div className="relative z-10 w-full px-5 py-4 lg:px-7 lg:py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span
              className="px-2.5 py-0.5 rounded-full flex items-center gap-1"
              style={{ background: 'rgba(244, 221, 180, 0.16)', color: '#F4DDB4' }}
            >
              <Sparkles className="w-3 h-3 text-[#F97228]" />
              {shift}
            </span>
            <span className="text-[#F4DDB4]/80">
              {user.role} &bull; {user.displayName || user.username}
            </span>
          </div>

          <h2 className="text-2xl lg:text-[28px] font-extrabold tracking-tight leading-tight text-white">
            {greeting},{' '}
            <span style={{ color: '#F4DDB4' }}>{shopName}</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold tabular-nums border"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                borderColor: 'rgba(244, 221, 180, 0.22)',
                color: '#FFFFFF',
                backdropFilter: 'blur(6px)'
              }}
            >
              <Clock className="w-3.5 h-3.5 text-[#F97228]" />
              <span>{timeStr}</span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border"
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                borderColor: 'rgba(244, 221, 180, 0.16)',
                color: '#F4DDB4'
              }}
            >
              <Calendar className="w-3.5 h-3.5 opacity-80" />
              <span>{dateStr}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
