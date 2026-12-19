import { CircleDot } from 'lucide-react';

export default function Brand({ dark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <CircleDot className="h-5 w-5" />
      </span>
      <span className={`text-xl font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
        DevTrack
      </span>
    </div>
  );
}