'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

// Set to 1 so the badge is always visible on the live site.
const MIN_TO_SHOW = 1;

// True only when you run "npm run dev" on your computer.
const IS_DEV = process.env.NODE_ENV === 'development';

// Set to true so the extra numbers are added to the real count in production.
const DEMO_ON = true;

export default function OnlineBadge() {
  const [realCount, setRealCount] = useState(0);
  const [demoCount, setDemoCount] = useState(0);

  // Part 1: real people. This runs on your computer AND on the live site.
  useEffect(() => {
    const key =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : String(Math.random()).slice(2);

    const channel = supabase.channel('online-visitors', {
      config: { presence: { key } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        setRealCount(Object.keys(channel.presenceState()).length);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ at: Date.now() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Part 2: the demo crowd. 
  // CHANGED: Removed the IS_DEV check so this runs and adds to the total in production too.
  useEffect(() => {
    if (!DEMO_ON) return;

    let demo = 600;
    setDemoCount(demo);
    const timer = setInterval(() => {
      demo += Math.floor(Math.random() * 91) - 45;
      demo = Math.max(200, Math.min(1800, demo));
      setDemoCount(demo);
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  // Part 3: add the two numbers together (Real + Demo)
  const total = realCount + demoCount;

  if (total < MIN_TO_SHOW) return null;

  return (
    <div className="fixed top-20 left-3 z-40 pointer-events-none">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-full shadow-lg">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
        </span>
        <span className="text-xs font-semibold text-white">
          {total.toLocaleString()} online
        </span>
        {/* Shows "demo" label if the extra numbers are turned on */}
        {DEMO_ON && <span className="text-[10px] text-slate-500">demo</span>}
      </div>
    </div>
  );
}