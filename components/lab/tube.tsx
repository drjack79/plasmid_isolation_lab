"use client"

import { useId } from "react"
import type { AnimationType, TubeState } from "@/lib/protocol"

const TOP = 30
const BOTTOM = 215
const HEIGHT = BOTTOM - TOP

type TubeProps = {
  state: TubeState
  animation?: AnimationType
  processing?: boolean
}

export function Tube({ state, animation, processing }: TubeProps) {
  const clipId = useId()
  const { fillLevel, bands, pellet } = state

  const columnHeight = fillLevel * HEIGHT
  const liquidTop = BOTTOM - columnHeight

  // build stacked bands top -> bottom
  let cursor = liquidTop
  const rects = bands.map((band, i) => {
    const h = band.fraction * columnHeight
    const rect = { y: cursor, h, band, key: i }
    cursor += h
    return rect
  })

  const spinning = processing && animation === "centrifuge"
  const inverting = processing && animation === "invert"
  const iceMix = processing && (animation === "incubate-ice" || state.temp === "ICE")

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={[
          "relative",
          spinning ? "animate-spin-fast" : "",
          inverting ? "animate-invert-shake" : "",
        ].join(" ")}
        style={{ transformOrigin: "50% 50%" }}
      >
        <svg
          viewBox="0 0 120 250"
          className="h-[360px] w-auto drop-shadow-sm"
          role="img"
          aria-label={`Microcentrifuge tube: ${state.tubeLabel}`}
        >
          <defs>
            <clipPath id={clipId}>
              <path d="M28,30 L92,30 L92,150 L60,215 L28,150 Z" />
            </clipPath>
            <linearGradient id={`glass-${clipId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.65" />
              <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="1" stopColor="#0b1c4a" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* liquid */}
          <g clipPath={`url(#${clipId})`}>
            {rects.map((r) => (
              <g key={r.key}>
                <rect
                  x={22}
                  y={r.y}
                  width={76}
                  height={Math.max(0, r.h + 0.6)}
                  fill={r.band.color}
                  style={{ transition: "all 700ms ease" }}
                />
                {r.band.precipitate &&
                  Array.from({ length: 14 }).map((_, k) => (
                    <circle
                      key={k}
                      cx={30 + ((k * 37) % 58)}
                      cy={r.y + 6 + ((k * 23) % Math.max(6, r.h - 10))}
                      r={1.6}
                      fill="#ffffff"
                      opacity={0.85}
                    />
                  ))}
                {r.band.viscous && r.h > 8 && (
                  <rect
                    x={22}
                    y={r.y}
                    width={76}
                    height={Math.max(0, r.h)}
                    fill={`url(#glass-${clipId})`}
                    opacity={0.15}
                  />
                )}
              </g>
            ))}

            {/* pellet at the tip */}
            {pellet && (
              <ellipse
                cx={60}
                cy={208}
                rx={pellet.kind === "dna" ? 9 : 13}
                ry={pellet.kind === "dna" ? 4 : 6}
                fill={pellet.color}
                stroke="#0b1c4a"
                strokeOpacity={0.18}
                style={{ transition: "all 700ms ease" }}
              />
            )}

            {/* bubbles while mixing / incubating */}
            {processing &&
              (animation === "incubate" || iceMix) &&
              Array.from({ length: 5 }).map((_, k) => (
                <circle
                  key={k}
                  cx={38 + k * 11}
                  cy={liquidTop + 20}
                  r={1.8}
                  fill="#ffffff"
                  opacity={0.7}
                  className="animate-rise"
                  style={{ animationDelay: `${k * 0.25}s` }}
                />
              ))}
          </g>

          {/* glass sheen */}
          <path
            d="M28,30 L92,30 L92,150 L60,215 L28,150 Z"
            fill={`url(#glass-${clipId})`}
            clipPath={`url(#${clipId})`}
          />

          {/* tube outline */}
          <path
            d="M28,30 L92,30 L92,150 L60,215 L28,150 Z"
            fill="none"
            stroke="#0b1c4a"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />

          {/* rim + cap */}
          <rect x={24} y={22} width={72} height={10} rx={3} fill="#0b1c4a" opacity={0.9} />
          <path
            d="M96,26 q12,0 12,10 q0,7 -8,8"
            fill="none"
            stroke="#0b1c4a"
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={0.85}
          />
          <rect x={22} y={20} width={76} height={4} rx={2} fill="#0b1c4a" />

          {/* graduation ticks */}
          {[60, 90, 120].map((y) => (
            <line key={y} x1={92} y1={y} x2={87} y2={y} stroke="#0b1c4a" strokeWidth={1.4} opacity={0.4} />
          ))}
        </svg>

        {iceMix && (
          <span className="pointer-events-none absolute inset-0 animate-ice-shimmer rounded-full bg-[radial-gradient(circle_at_50%_70%,rgba(120,190,240,0.35),transparent_60%)]" />
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-medium text-foreground">
          {state.tubeLabel}
        </span>
        {state.temp && (
          <span
            className={[
              "rounded-full px-2.5 py-1 font-mono text-xs font-semibold",
              state.temp === "ICE"
                ? "bg-chart-3/15 text-chart-3"
                : "bg-accent/15 text-accent",
            ].join(" ")}
          >
            {state.temp === "ICE" ? "0-4°C" : "~25°C"}
          </span>
        )}
      </div>
    </div>
  )
}
