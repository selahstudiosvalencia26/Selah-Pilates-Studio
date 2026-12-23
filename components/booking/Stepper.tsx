import { Check } from "@phosphor-icons/react";

// Where the customer is in the booking: a row of numbered steps. Finished steps show a tick.
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol aria-label="Booking steps" className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, i) => {
        const done = i < current;
        const on = i === current;
        return (
          <li key={label} aria-current={on ? "step" : undefined} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm transition-[background-color,color,border-color] duration-500 motion-reduce:transition-none ${done ? "bg-ink text-page" : on ? "border border-ink bg-page text-ink" : "border border-line text-muted"}`}
            >
              {done ? <Check aria-hidden="true" size={14} weight="bold" /> : i + 1}
            </span>
            <span className={`text-base transition-colors duration-500 motion-reduce:transition-none ${on ? "text-ink" : "text-muted"} ${on ? "" : "max-sm:sr-only"}`}>{label}</span>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="relative block h-px w-6 bg-line sm:w-12">
                <span className={`absolute inset-y-0 left-0 bg-ink transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${done ? "w-full" : "w-0"}`} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
