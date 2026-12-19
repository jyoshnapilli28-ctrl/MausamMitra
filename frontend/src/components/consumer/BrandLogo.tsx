import { Link } from 'react-router-dom';
import { BRAND } from '@/config/brand';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  compact = false,
  className = '',
}: BrandLogoProps) {
  return (
    <Link
      to="/"
      aria-label={`${BRAND.name} home`}
      className={`inline-flex items-center gap-3 ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-11 w-11 shrink-0"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="4"
          width="112"
          height="112"
          rx="28"
          fill="#142D4E"
        />

        <circle
          cx="77"
          cy="39"
          r="17"
          fill="#F59E0B"
        />

        {[0, 45, 90, 135, 180, 225, 270, 315].map(
          (angle) => (
            <line
              key={angle}
              x1="77"
              y1="15"
              x2="77"
              y2="10"
              transform={`rotate(${angle} 77 39)`}
              stroke="#F59E0B"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )
        )}

        <path
          d="M28 69 C13 69 15 48 31 47
             C33 28 60 28 65 48
             C85 44 94 69 76 69 Z"
          fill="#FFFFFF"
        />

        <path
          d="M30 99 Q30 82 55 82 Q82 82 82 70"
          fill="none"
          stroke="#34D399"
          strokeWidth="9"
          strokeLinecap="round"
        />

        <path
          d="M30 99 Q30 82 55 82 Q82 82 82 70"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-[#142D4E]">
            {BRAND.name}
          </span>

          <span className="text-xs font-medium text-[#13865B]">
            {BRAND.nativeName}
          </span>
        </span>
      )}
    </Link>
  );
}
