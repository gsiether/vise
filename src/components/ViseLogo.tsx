"use client";

import { useId } from "react";

type ViseLogoProps = {
  size?: number;
  className?: string;
};

export function ViseLogo({ size = 40, className = "" }: ViseLogoProps) {
  const id = `vise-${useId().replace(/:/g, "-")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <rect
        width="40"
        height="40"
        rx="10"
        fill={`url(#${id})`}
      />
      <path
        d="M12 28L20 14L28 28H24L20 20L16 28H12Z"
        fill="white"
      />
      <defs>
        <linearGradient
          id={id}
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2563eb" />
          <stop offset="0.5" stopColor="#6366f1" />
          <stop offset="1" stopColor="#5856d6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
