export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="19" fill="#1e4d2b" />
      <path d="M11 25c3.5 5 14.5 5 18 0" stroke="#e9a23b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M20 23c0-7 4-11 9-12 0 6-3 11-9 12Z" fill="#a9cba9" />
      <path d="M20 23c0-6-3-9.5-8-10.5 0 5 3 9.5 8 10.5Z" fill="#e9a23b" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[1.45rem] font-semibold tracking-tight text-leaf-800">
        Nutri<span className="italic text-turmeric-500">Nest</span>
      </span>
    </span>
  );
}
