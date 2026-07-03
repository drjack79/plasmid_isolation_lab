"use client"

import { useMemo, useState } from "react"
import {
  ArrowRight,
  FlaskConical,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  Thermometer,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { INITIAL_TUBE, PROTOCOL } from "@/lib/protocol"
import { Tube } from "@/components/lab/tube"
import { StepTracker } from "@/components/lab/step-tracker"

const DURATION = 2400

export function VirtualLab() {
  const [completed, setCompleted] = useState(0)
  const [processing, setProcessing] = useState(false)

  const total = PROTOCOL.length
  const finished = completed >= total
  const activeIndex = Math.min(completed, total - 1)
  const activeStep = PROTOCOL[activeIndex]

  const displayedTube = useMemo(() => {
    if (completed === 0) return INITIAL_TUBE
    return PROTOCOL[completed - 1].result
  }, [completed])

  const performStep = () => {
    if (processing || finished) return
    setProcessing(true)
    window.setTimeout(() => {
      setCompleted((c) => c + 1)
      setProcessing(false)
    }, DURATION)
  }

  const reset = () => {
    setProcessing(false)
    setCompleted(0)
  }

  const activeReagents = PROTOCOL.filter((s) => s.reagent).map((s) => s.reagent!)
  const uniqueReagents = activeReagents.filter(
    (r, i, arr) => arr.findIndex((x) => x.name === r.name) === i,
  )

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 md:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 border-b-2 border-primary/15 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FlaskConical className="size-6" />
          </span>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Virtual Molecular Biology Lab
            </p>
            <h1 className="text-pretty font-display text-2xl font-bold leading-tight text-foreground md:text-4xl">
              Plasmid DNA Isolation
            </h1>
            <p className="mt-1 max-w-xl text-pretty text-sm text-muted-foreground">
              Isolate plasmid DNA from bacterial cells using the alkaline lysis
              method. Perform each step and watch the tube respond.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-border bg-card px-4 py-2 text-center">
            <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Progress
            </p>
            <p className="font-display text-lg font-bold text-foreground">
              {completed}
              <span className="text-muted-foreground"> / {total}</span>
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={reset}
            disabled={completed === 0 && !processing}
            className="gap-2 bg-card"
          >
            <RotateCcw className="size-4" />
            Reset
          </Button>
        </div>
      </header>

      {/* Progress bar */}
      <div className="mb-8 h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${(completed / total) * 100}%` }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)_360px]">
        {/* Left: step tracker */}
        <aside className="order-2 rounded-xl border border-border bg-card p-4 lg:order-1">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-foreground">
            Protocol Steps
          </h2>
          <StepTracker completed={completed} activeIndex={activeIndex} />
        </aside>

        {/* Center: workbench */}
        <section className="order-1 flex flex-col items-center justify-between rounded-xl border-2 border-primary/15 bg-[radial-gradient(circle_at_50%_0%,var(--card),var(--background))] p-6 lg:order-2">
          <div className="mb-2 flex w-full items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-xs font-medium text-muted-foreground">
              <Thermometer className="size-4" />
              Workbench
            </span>
            <span className="flex items-center gap-2 font-mono text-xs font-medium text-muted-foreground">
              {processing ? (
                <>
                  <Loader2 className="size-4 animate-spin text-accent" />
                  Running…
                </>
              ) : finished ? (
                <span className="text-chart-4">Complete</span>
              ) : (
                "Ready"
              )}
            </span>
          </div>

          <Tube
            state={displayedTube}
            animation={activeStep?.animation}
            processing={processing}
          />

          {finished ? (
            <div className="mt-4 flex w-full flex-col items-center gap-2 rounded-lg border border-chart-4/40 bg-chart-4/10 p-4 text-center">
              <Sparkles className="size-6 text-chart-4" />
              <p className="font-display text-lg font-bold text-foreground">
                Plasmid DNA purified!
              </p>
              <p className="text-sm text-muted-foreground">
                Your plasmid is resuspended in TE buffer and ready for downstream
                applications such as restriction digestion, PCR, or transformation.
              </p>
            </div>
          ) : (
            <p className="mt-4 max-w-sm text-balance text-center text-sm text-muted-foreground">
              {processing
                ? activeStep.action + "…"
                : `Next: ${activeStep.title}`}
            </p>
          )}
        </section>

        {/* Right: instruction + reagents */}
        <aside className="order-3 flex flex-col gap-4">
          {!finished && (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                  Step {activeStep.id}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 font-mono text-xs font-medium text-secondary-foreground">
                  {activeStep.realTime}
                </span>
              </div>
              <h3 className="mb-2 font-display text-lg font-bold leading-snug text-foreground">
                {activeStep.title}
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-foreground/80">
                {activeStep.instruction}
              </p>

              {activeStep.reagent && (
                <div className="mb-4 flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
                  <span
                    className="size-8 shrink-0 rounded-full border border-border"
                    style={{ backgroundColor: activeStep.reagent.color }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {activeStep.reagent.name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      Add {activeStep.reagent.volume}
                    </p>
                  </div>
                </div>
              )}

              <div className="mb-4 flex gap-2 rounded-lg bg-primary/5 p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-accent" />
                <p className="text-xs leading-relaxed text-foreground/75">
                  <span className="font-semibold text-foreground">Why: </span>
                  {activeStep.note}
                </p>
              </div>

              <Button
                onClick={performStep}
                disabled={processing}
                className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
                size="lg"
              >
                {processing ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Working…
                  </>
                ) : (
                  <>
                    {activeStep.action}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          )}

          {finished && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-2 font-display text-lg font-bold text-foreground">
                Experiment complete
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-foreground/80">
                You have successfully isolated plasmid DNA through resuspension,
                alkaline lysis, neutralization, phenol–chloroform extraction, and
                isopropanol precipitation.
              </p>
              <Button onClick={reset} className="w-full gap-2" size="lg">
                <RotateCcw className="size-4" />
                Run the protocol again
              </Button>
            </div>
          )}

          {/* Reagent shelf */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-foreground">
              Reagent Shelf
            </h3>
            <ul className="flex flex-col gap-2">
              {uniqueReagents.map((r) => (
                <li key={r.name} className="flex items-center gap-3">
                  <span
                    className="size-5 shrink-0 rounded-full border border-border"
                    style={{ backgroundColor: r.color }}
                  />
                  <span className="text-sm font-medium text-foreground">
                    {r.name}
                  </span>
                  <span className="ml-auto font-mono text-xs text-muted-foreground">
                    {r.volume}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
