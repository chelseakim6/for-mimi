interface PawIconProps {
  size?: number;
  color?: string;
  filled?: boolean;
  className?: string;
}

export function PawIcon({ size = 32, color = 'currentColor', filled = false, className = '' }: PawIconProps) {
  if (filled) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        className={className}
        aria-hidden="true"
      >
        <ellipse cx="6" cy="7" rx="1.5" ry="2" />
        <ellipse cx="10" cy="5.5" rx="1.5" ry="2" />
        <ellipse cx="14" cy="5.5" rx="1.5" ry="2" />
        <ellipse cx="18" cy="7" rx="1.5" ry="2" />
        <path d="M12 9c-3.5 0-6.5 2-7 5.5-.3 2 .5 4 2 5s3.5 1.5 5 1.5 3.5-.5 5-1.5 2.3-3 2-5c-.5-3.5-3.5-5.5-7-5.5z" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Single continuous line paw print */}
      <path d="M8 10 Q8 7 10.5 7 Q13 7 13 10 Q13 13 10.5 13 Q8 13 8 10 Z" />
      <path d="M14 8 Q14 5 16.5 5 Q19 5 19 8 Q19 11 16.5 11 Q14 11 14 8 Z" />
      <path d="M20 8 Q20 5 22.5 5 Q25 5 25 8 Q25 11 22.5 11 Q20 11 20 8 Z" />
      <path d="M24 14 Q24 11 26.5 11 Q29 11 29 14 Q29 17 26.5 17 Q24 17 24 14 Z" />
      <path d="M17 14 C10 14 7 18 7 22 C7 26 10 28 14 28 C16 28 17.5 27 19 27 C20.5 27 22 28 24 28 C28 28 31 26 31 22 C31 18 27 14 20 14 C19 14 18 14 17 14 Z" />
    </svg>
  );
}
