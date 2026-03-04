'use client'

import React from 'react'

interface CityTransitLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'full' | 'icon' | 'text'
  className?: string
  textClassName?: string
}

const sizeMap = {
  sm: { icon: 28, text: 'text-base' },
  md: { icon: 36, text: 'text-xl' },
  lg: { icon: 48, text: 'text-3xl' },
  xl: { icon: 64, text: 'text-4xl' },
}

/**
 * CityTransit Logo - Elegante logo de transporte urbano
 * Combina un bus estilizado con elementos de ciudad y conectividad
 */
export default function CityTransitLogo({
  size = 'md',
  variant = 'full',
  className = '',
  textClassName = '',
}: CityTransitLogoProps) {
  const { icon: iconSize, text: textSize } = sizeMap[size]

  const LogoIcon = () => (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm"
    >
      {/* Fondo circular con gradiente */}
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="50%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="busGrad" x1="14" y1="22" x2="50" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
        <linearGradient id="roadGrad" x1="0" y1="48" x2="64" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#c7d2fe" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      {/* Círculo de fondo */}
      <rect width="64" height="64" rx="16" fill="url(#logoGrad)" />

      {/* Edificios de ciudad (fondo sutil) */}
      <rect x="10" y="16" width="4" height="14" rx="1" fill="white" opacity="0.15" />
      <rect x="16" y="12" width="5" height="18" rx="1" fill="white" opacity="0.12" />
      <rect x="23" y="18" width="3" height="12" rx="1" fill="white" opacity="0.1" />
      <rect x="43" y="14" width="4" height="16" rx="1" fill="white" opacity="0.12" />
      <rect x="49" y="18" width="5" height="12" rx="1" fill="white" opacity="0.15" />

      {/* Línea de ruta / carretera */}
      <path
        d="M8 47 Q20 44 32 47 Q44 50 56 47"
        stroke="url(#roadGrad)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Bus principal */}
      <g>
        {/* Cuerpo del bus */}
        <rect x="16" y="26" width="32" height="16" rx="4" fill="url(#busGrad)" />

        {/* Techo del bus */}
        <path
          d="M20 26 L20 23 Q20 21 22 21 L42 21 Q44 21 44 23 L44 26"
          fill="white"
          opacity="0.9"
        />

        {/* Ventanas */}
        <rect x="20" y="28" width="6" height="6" rx="1.5" fill="#6366f1" opacity="0.7" />
        <rect x="29" y="28" width="6" height="6" rx="1.5" fill="#6366f1" opacity="0.7" />
        <rect x="38" y="28" width="6" height="6" rx="1.5" fill="#6366f1" opacity="0.7" />

        {/* Parabrisas */}
        <rect x="44" y="24" width="5" height="12" rx="2" fill="white" opacity="0.6" />

        {/* Puerta */}
        <rect x="14" y="28" width="4" height="10" rx="1" fill="white" opacity="0.5" />

        {/* Ruedas */}
        <circle cx="22" cy="43" r="3.5" fill="#1e1b4b" />
        <circle cx="22" cy="43" r="1.5" fill="#c7d2fe" />
        <circle cx="42" cy="43" r="3.5" fill="#1e1b4b" />
        <circle cx="42" cy="43" r="1.5" fill="#c7d2fe" />
      </g>

      {/* Señales de conectividad / ondas WiFi (simboliza inteligencia) */}
      <g opacity="0.6">
        <path
          d="M50 16 Q52 14 54 16"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M48 13 Q52 9 56 13"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M46 10 Q52 4 58 10"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Punto de ubicación GPS */}
      <circle cx="52" cy="18" r="2" fill="#fbbf24" />
      <circle cx="52" cy="18" r="1" fill="white" />
    </svg>
  )

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <LogoIcon />
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <span className={`font-extrabold tracking-tight ${textSize} ${textClassName}`}>
        City<span className="text-gradient">Transit</span>
      </span>
    )
  }

  // variant === 'full'
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoIcon />
      <div className="flex flex-col">
        <span className={`font-extrabold tracking-tight leading-tight ${textSize} ${textClassName}`}>
          City<span className="text-gradient">Transit</span>
        </span>
        {size !== 'sm' && (
          <span className="text-[10px] font-medium tracking-widest uppercase opacity-60">
            Transporte Inteligente
          </span>
        )}
      </div>
    </div>
  )
}
