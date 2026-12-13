type IconProps = { className?: string };

export function IconSearch({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12.6 12.6 17 17" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconTable({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="3.5" width="14" height="13" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 8h14M8 8v8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconGrid({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="3" width="6" height="6" rx="0.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="3" width="6" height="6" rx="0.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="0.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="11" width="6" height="6" rx="0.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconExternal({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M8 5H5.5A1.5 1.5 0 0 0 4 6.5v8A1.5 1.5 0 0 0 5.5 16h8a1.5 1.5 0 0 0 1.5-1.5V12" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 4h5v5M16 4l-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconClose({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconMark({ className }: IconProps) {
  return (
    <svg className={className ?? "mark-icon"} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="9" cy="22" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="23" cy="10" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 20.2 20.1 12" fill="none" stroke="#9a3d24" strokeWidth="1.6" />
    </svg>
  );
}

export function IconPlay({ className }: IconProps) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M7.5 5.5v9l8-4.5-8-4.5Z" fill="currentColor" />
    </svg>
  );
}
