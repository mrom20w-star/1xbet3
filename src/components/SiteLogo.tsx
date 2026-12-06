import React from 'react';

interface SiteLogoProps {
  className?: string;
  lightText?: boolean;
  name?: string;
}

export const SiteLogo: React.FC<SiteLogoProps> = ({
  className = 'h-9 w-24',
  lightText = false,
  name,
}) => {
  const custom = name?.trim();
  if (custom && custom.toUpperCase() !== '1XBET') {
    return (
      <span
        className={`inline-flex items-center justify-center font-black tracking-tight text-xl select-none ${
          lightText ? 'text-white' : 'text-[#09203F]'
        }`}
        aria-label={custom}
      >
        {custom}
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 180 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="1XBET"
    >
      {/* 1 */}
      <path
        d="M14 10H24L18.5 38H8.5L13 16.5H7.5L9 10H14Z"
        fill={lightText ? '#FFFFFF' : '#09203F'}
      />
      {/* X */}
      <path
        d="M27.5 10H38.5L43 18.8L51.5 10H62.5L47.8 24L57.5 38H46.5L41.5 29.2L32.8 38H21.8L36.8 24L27.5 10Z"
        fill={lightText ? '#FFFFFF' : '#09203F'}
      />
      {/* BET */}
      <path
        d="M66.5 10H85.5C91.2 10 94.5 12.6 93.6 17.2C93 20.4 90.8 22.3 87.8 23.1C90.6 23.9 92.2 26.2 91.5 29.9C90.5 35.1 86.2 38 79.8 38H61L66.5 10ZM73.8 20.8H80.8C83.1 20.8 84.5 19.8 84.8 18.1C85.1 16.4 84 15.5 81.8 15.5H74.8L73.8 20.8ZM71.6 32.5H79.2C81.8 32.5 83.2 31.4 83.6 29.4C84 27.4 82.6 26.3 80 26.3H72.8L71.6 32.5Z"
        fill="#0095FF"
      />
      <path
        d="M99 10H125L123.7 16.2H107.2L106 21.1H120.8L119.5 27.1H104.8L103.5 31.8H120.5L119.2 38H93.5L99 10Z"
        fill="#0095FF"
      />
      <path
        d="M128.5 10H158.5L157.1 16.6H147L142.8 38H133.3L137.5 16.6H127.2L128.5 10Z"
        fill="#0095FF"
      />
      {/* Subtle dynamic underline swoosh */}
      <path
        d="M62 42.5C95 40 132 40.2 158 42.5"
        stroke="#0095FF"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
};
