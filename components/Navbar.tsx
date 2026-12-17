'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setLoading(false);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (loading) return <div className="w-24 h-10 bg-slate-800 rounded-full animate-pulse"></div>;

  return (
    <div className="flex gap-4">
      {isLoggedIn ? (
        <button
          onClick={handleLogout}
          className="px-5 py-2 text-sm font-medium bg-red-600 hover:bg-red-500 rounded-full transition shadow-lg shadow-red-600/20 text-white"
        >
          Log Out
        </button>
      ) : (
        <>
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition">Login</Link>
          <Link href="/signup" className="px-5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 rounded-full transition shadow-lg shadow-blue-600/20">Sign Up</Link>
        </>
      )}
    </div>
  );
}