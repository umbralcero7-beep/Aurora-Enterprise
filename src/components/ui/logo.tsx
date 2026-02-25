import React from "react"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  iconOnly?: boolean
}

export function Logo({ className, iconOnly = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-12 w-12 shrink-0 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20">
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          className="h-8 w-8 text-white"
        >
          <path 
            d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z" 
            fill="currentColor" 
          />
        </svg>
      </div>
      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span className="text-2xl font-michroma tracking-tight text-slate-900 uppercase">
            Aurora
          </span>
          <span className="text-[8px] font-black tracking-[0.4em] text-slate-300 uppercase mt-0.5">
            Sistema Operativo
          </span>
        </div>
      )}
    </div>
  )
}