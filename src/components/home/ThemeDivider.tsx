export function ThemeDivider() {
  return (
    <div className="theme-divider" aria-hidden="true">
      <svg viewBox="0 0 960 40" fill="none">
        <defs>
          <linearGradient id="tdGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#5cc0ff" stopOpacity="0" />
            <stop offset="25%" stopColor="#5cc0ff" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#6fdc7a" />
            <stop offset="100%" stopColor="#6fdc7a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="td-line" d="M20 20 H940" stroke="url(#tdGrad)" strokeWidth="2" />
        <circle className="td-core" cx="480" cy="20" r="6" fill="#6fdc7a" />
        <circle className="td-spark" cx="310" cy="20" r="3" fill="#5cc0ff" />
        <circle className="td-spark-2" cx="650" cy="20" r="3" fill="#f2c14e" />
      </svg>
    </div>
  );
}
