'use client';

import { useState, useEffect } from 'react';

// The banner hides itself after this date. Change it if you want it to stay longer.
const HIDE_AFTER = new Date('2027-01-03T00:00:00');

export default function ChristmasBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(new Date() < HIDE_AFTER);
  }, []);

  if (!show) return null;

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 pb-12">
      <div className="max-w-3xl mx-auto bg-gradient-to-r from-red-500/10 via-emerald-500/10 to-red-500/10 border border-emerald-500/20 rounded-2xl px-5 py-4 text-center">
        <p className="text-sm md:text-base font-semibold text-white">
          {'\u{1F384}'} Make this Christmas special! Get an online chat job, earn extra income and enjoy the festive season. Start today {'\u{1F4B0}'}
        </p>
      </div>
    </section>
  );
}