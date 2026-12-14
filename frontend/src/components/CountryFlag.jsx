export function CountryFlag({ code, className = 'w-6 h-4 rounded-[3px] shadow-sm shrink-0 border border-slate-200' }) {
  if (code === 'UG') {
    return (
      <svg viewBox="0 0 36 24" className={className} aria-label="Uganda Flag">
        <rect y="0" width="36" height="4" fill="#000000" />
        <rect y="4" width="36" height="4" fill="#FCDC04" />
        <rect y="8" width="36" height="4" fill="#D90000" />
        <rect y="12" width="36" height="4" fill="#000000" />
        <rect y="16" width="36" height="4" fill="#FCDC04" />
        <rect y="20" width="36" height="4" fill="#D90000" />
        <circle cx="18" cy="12" r="4.2" fill="#FFFFFF" />
        <circle cx="18" cy="11.5" r="1.7" fill="#D90000" />
      </svg>
    );
  }
  if (code === 'CD') {
    return (
      <svg viewBox="0 0 36 24" className={className} aria-label="DRC Flag">
        <rect width="36" height="24" fill="#007FFF" />
        <path d="M0 24 L36 0 L36 6 L6 24 Z" fill="#F7D618" />
        <path d="M0 24 L36 1.5 L36 4.5 L3 24 Z" fill="#CE1021" />
        <polygon points="6.5,3 7.4,5.6 10.2,5.6 7.9,7.2 8.8,9.8 6.5,8.2 4.2,9.8 5.1,7.2 2.8,5.6 5.6,5.6" fill="#F7D618" />
      </svg>
    );
  }
  if (code === 'SS') {
    return (
      <svg viewBox="0 0 36 24" className={className} aria-label="South Sudan Flag">
        <rect y="0" width="36" height="7" fill="#000000" />
        <rect y="7" width="36" height="1.5" fill="#FFFFFF" />
        <rect y="8.5" width="36" height="7" fill="#DA121A" />
        <rect y="15.5" width="36" height="1.5" fill="#FFFFFF" />
        <rect y="17" width="36" height="7" fill="#078930" />
        <polygon points="0,0 16,12 0,24" fill="#0F47AF" />
        <polygon points="5.5,9.5 6.2,11.3 8.1,11.3 6.6,12.4 7.2,14.2 5.5,13.1 3.8,14.2 4.4,12.4 2.9,11.3 4.8,11.3" fill="#FCDD09" />
      </svg>
    );
  }
  if (code === 'TR') {
    return (
      <svg viewBox="0 0 36 24" className={className} aria-label="Türkiye Flag">
        <rect width="36" height="24" fill="#E30A17" />
        <circle cx="14.5" cy="12" r="6" fill="#FFFFFF" />
        <circle cx="16.2" cy="12" r="4.8" fill="#E30A17" />
        <polygon
          points="21.5,9.3 22.4,11.1 24.4,11.1 22.8,12.3 23.4,14.2 21.5,13 19.6,14.2 20.2,12.3 18.6,11.1 20.6,11.1"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return null;
}
