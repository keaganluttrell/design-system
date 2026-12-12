import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { CheckIcon } from "lucide-react"

// A fixed frame: every label the button can show is laid out in the same grid cell,
// so the button is always as wide as its longest label and never moves.
const buttonVariants = cva(
  "group/button relative inline-grid shrink-0 place-items-center rounded-lg border border-transparent bg-clip-padding text-body font-semibold whitespace-nowrap outline-none select-none transition-[transform,background-color,color] duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px active:not-aria-[haspopup]:scale-[0.98] data-disabled:pointer-events-none data-disabled:opacity-50 data-[state=pending]:opacity-100 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
      size: {
        default: "h-control px-4",
        icon: "size-control",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonState = "idle" | "pending" | "done"

const slot = "col-start-1 row-start-1 inline-flex items-center gap-2"

function Button({
  className,
  variant = "default",
  size = "default",
  state = "idle",
  pending,
  done,
  disabled,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Which label shows. The frame stays the size of the longest one. */
    state?: ButtonState
    /** Label while the action runs, e.g. "Paying…". The button ignores presses meanwhile. */
    pending?: React.ReactNode
    /** Label after success, e.g. "Paid". Shown with a tick. */
    done?: React.ReactNode
  }) {
  const hide = (s: ButtonState) => (state === s ? undefined : true)
  return (
    <ButtonPrimitive
      data-slot="button"
      data-state={state}
      aria-busy={state === "pending" || undefined}
      disabled={disabled || state === "pending"}
      focusableWhenDisabled={state === "pending"}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      <span className={cn(slot, hide("idle") && "invisible")} aria-hidden={hide("idle")}>
        {children}
      </span>
      {pending !== undefined && (
        <span className={cn(slot, hide("pending") && "invisible")} aria-hidden={hide("pending")}>
          {pending}
        </span>
      )}
      {done !== undefined && (
        <span className={cn(slot, hide("done") && "invisible")} aria-hidden={hide("done")}>
          {state === "done" ? (
            <CheckIcon className="animate-in duration-200 ease-out fade-in-0 zoom-in-50" />
          ) : (
            <span className="size-4" />
          )}
          {done}
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {state === "pending" ? pending : state === "done" ? done : null}
      </span>
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants, type ButtonState }
