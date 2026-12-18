'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

type Testimonial = {
  id: string;
  name: string;
  town: string;
  comment: string;
  photo_url: string | null;
};

const COLORS = [
  'bg-blue-600',
  'bg-emerald-600',
  'bg-purple-600',
  'bg-orange-600',
  'bg-pink-600',
  'bg-cyan-600',
];

function colorFor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return COLORS[sum % COLORS.length];
}

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('testimonials')
        .select('id, name, town, comment, photo_url')
        .eq('active', true)
        .order('created_at', { ascending: false });
      if (data) setItems(data as Testimonial[]);
    };
    load();
  }, []);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  const current = items[index % items.length];
  const goNext = () => setIndex((index + 1) % items.length);
  const goPrev = () => setIndex((index - 1 + items.length) % items.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = e.changedTouches[0].clientX - touchStartX.current;
      if (diff < -50) goNext();
      if (diff > 50) goPrev();
    }
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
      <h3 className="text-2xl font-bold text-white text-center mb-8">What Our Users Say</h3>

      <div className="max-w-2xl mx-auto flex items-center gap-3">
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous testimonial"
            className="hidden sm:flex w-10 h-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-2xl leading-none transition"
          >
            &lsaquo;
          </button>
        )}

        <div
          className="flex-1 min-h-[200px] bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex items-center gap-4 mb-4">
            {current.photo_url ? (
              <img
                src={current.photo_url}
                alt={current.name}
                className="w-14 h-14 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-white flex-shrink-0 ${colorFor(current.name)}`}>
                {current.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-bold text-white">{current.name}</p>
              <p className="text-sm text-slate-400">{current.town}</p>
            </div>
          </div>
          <p className="text-slate-300 break-words">&ldquo;{current.comment}&rdquo;</p>
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next testimonial"
            className="hidden sm:flex w-10 h-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-2xl leading-none transition"
          >
            &rsaquo;
          </button>
        )}
      </div>

      {items.length > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {items.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={'Show testimonial ' + (i + 1)}
              className={`h-2.5 rounded-full transition-all ${i === index % items.length ? 'w-6 bg-emerald-400' : 'w-2.5 bg-slate-600 hover:bg-slate-500'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}