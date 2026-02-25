
import React from "react"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  iconOnly?: boolean
}

export function Logo({ className, iconOnly = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-10 w-10 shrink-0">
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="h-full w-full text-secondary"
        >
          {/* El Umbral (Arco) */}
          <path 
            d="M4 21V9C4 4.58172 7.58172 1 12 1C16.4183 1 20 4.58172 20 9V21" 
            className="text-white/40"
          />
          {/* El Cero / Sol Naciente (Aurora) */}
          <circle cx="12" cy="9" r="3" className="text-secondary" />
          {/* Destellos de IA / Aurora */}
          <path d="M12 3V5" className="text-secondary animate-pulse" />
          <path d="M16.5 4.5L15 6" className="text-secondary animate-pulse" />
          <path d="M7.5 4.5L9 6" className="text-secondary animate-pulse" />
          {/* Base sólida */}
          <path d="M2 21H22" className="text-white/20" />
        </svg>
      </div>
      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span className="text-2xl font-black tracking-tighter text-white uppercase italic">
            AURORA
          </span>
          <span className="text-[8px] font-bold tracking-[0.2em] text-white/40 uppercase">
            SISTEMA OPERATIVO
          </span>
        </div>
      )}
    </div>
  )
}
