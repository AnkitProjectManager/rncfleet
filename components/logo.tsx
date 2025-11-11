import React from "react"

export function Logo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Lightning bolt icon */}
      <path
        d="M25 5L15 25H30L20 45"
        stroke="#0D9488"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Circle around lightning */}
      <circle
        cx="22.5"
        cy="25"
        r="18"
        stroke="#0D9488"
        strokeWidth="2"
        fill="none"
      />
      {/* Text */}
      <text
        x="50"
        y="20"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="16"
        fontWeight="700"
        fill="#111827"
      >
        EV Fleet Manager
      </text>
      <text
        x="50"
        y="38"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="12"
        fontWeight="500"
        fill="#0D9488"
        opacity="0.9"
      >
        Electric Vehicle Solutions
      </text>
    </svg>
  )
}

export function LogoIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Lightning bolt */}
      <path
        d="M25 5L15 25H30L20 45"
        stroke="#0D9488"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Circle */}
      <circle
        cx="25"
        cy="25"
        r="18"
        stroke="#0D9488"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  )
}
