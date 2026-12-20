'use client';

import { useState } from 'react';
import UnlockModal from './UnlockModal';

interface JobCardProps {
  id: string;
  title: string;
  description: string;
  expectedEarnings: number;
  price: number;
}

export default function JobCard({ id, title, description, expectedEarnings, price }: JobCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
            {title}
          </h4>
          <span className="px-3 py-1 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full whitespace-nowrap ml-2">
            Earn {expectedEarnings} KES
          </span>
        </div>

        <p className="text-sm text-slate-400 mb-4 flex-grow line-clamp-3">
          {description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-500">Unlock Fee</p>
            <p className="text-xl font-bold text-white">{price} KES</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-500/40 hover:scale-105 active:scale-95"
          >
            Unlock Link {'\u{1F513}'}
          </button>
        </div>
      </div>

      <UnlockModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        jobTitle={title}
        price={price}
        jobId={id}
      />
    </>
  );
}