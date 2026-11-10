export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M31.8 8.2C25.7 2.7 15.6 3.6 9.4 9.1C2.5 15.2 2.8 26.3 10.1 32.1C16.7 37.3 27 35.8 31.9 29.1C36 23.4 34.3 14.8 28.1 11.2C22.8 8.1 15.4 10.2 13 15.7C10.9 20.6 13.5 26.5 18.7 27.8C23.1 28.9 27.4 25.7 27.2 21.4C27 17.9 23.7 15.4 20.4 16.5C17.8 17.4 16.5 20.3 17.8 22.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle className="amb-mark-seed" cx="18.4" cy="23.1" r="2.2" />
    </svg>
  );
}
