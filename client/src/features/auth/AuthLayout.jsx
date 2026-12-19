import { CircleDot, ShieldCheck, Users, BarChart3 } from 'lucide-react';

const highlights = [
  { icon: CircleDot, text: 'Report bugs, features and improvements in seconds' },
  { icon: Users, text: 'Assign work and keep ownership clear' },
  { icon: BarChart3, text: 'See workload and progress at a glance' },
];

function Brand({ dark = false }) {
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

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[5fr_6fr]">
      <aside className="hidden flex-col justify-between bg-navy-900 p-12 lg:flex">
        <Brand dark />
        <div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Report. Track.
            <br />
            <span className="text-indigo-400">Resolve.</span>
          </h2>
          <p className="mt-4 max-w-sm text-slate-400">
            A centralized workspace for development teams to manage software issues.
          </p>
          <ul className="mt-10 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-navy-700 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4" /> Secure, cookie-based sessions
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Brand />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </main>
    </div>
  );
}