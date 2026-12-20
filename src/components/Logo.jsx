/* eslint-disable react/prop-types */
export default function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={light ? '#ffffff' : '#277a71'} />
        <path
          d="M16 24c-4.4-2.6-7-5.6-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 23 15c0 3.4-2.6 6.4-7 9z"
          fill={light ? '#277a71' : '#ffffff'}
        />
        <path
          d="M8.5 25.5c2.5-1.6 5-2.3 7.5-2.3s5 .7 7.5 2.3"
          stroke={light ? '#7fcfc2' : '#b0e4da'}
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-stone-900'}`}>
        Neuro<span className={light ? 'text-brand-200' : 'text-brand-600'}>Nest</span>
      </span>
    </span>
  );
}
