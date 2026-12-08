import { useState } from 'react';

interface ParishImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ParishImage({ src, alt, className = '', fallbackTitle }: ParishImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#174C35] via-[#23643F] to-[#795238] text-white p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="opacity-80 mb-2"
          aria-hidden="true"
        >
          <path d="M12 2v20M7 8h10" strokeLinecap="round" />
        </svg>
        <p className="font-serif text-base tracking-wide text-white/90">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
