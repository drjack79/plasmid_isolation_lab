"use client"

import { Check } from "lucide-react"
import { PROTOCOL } from "@/lib/protocol"

type StepTrackerProps = {
  completed: number
  activeIndex: number
}

export function StepTracker({ completed, activeIndex }: StepTrackerProps) {
  return (
    <ol className="flex flex-col gap-1">
      {PROTOCOL.map((step, i) => {
        const isDone = i < completed
        const isActive = i === activeIndex && completed < PROTOCOL.length
        return (
          <li key={step.id}>
            <div
              className={[
                "flex items-center gap-3 rounded-md px-3 py-2 transition-colors",
                isActive ? "bg-primary text-primary-foreground" : "text-foreground",
              ].join(" ")}
            >
              <span
                className={[
                  "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  isDone
                    ? "border-accent bg-accent text-accent-foreground"
                    : isActive
                      ? "border-primary-foreground/40 bg-primary-foreground/15 text-primary-foreground"
                      : "border-border bg-card text-muted-foreground",
                ].join(" ")}
              >
                {isDone ? <Check className="size-3.5" aria-label="done" /> : step.id}
              </span>
              <span
                className={[
                  "text-sm font-medium",
                  isActive ? "" : isDone ? "text-foreground" : "text-muted-foreground",
                ].join(" ")}
              >
                {step.short}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
