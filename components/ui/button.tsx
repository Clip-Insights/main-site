import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Customized for the Clip Insights marketing site:
// - Sizes match the site's calls to action: 52px (48px on phones) by default,
//   44px for `sm`; icon buttons are 44px touch targets.
// - Focus uses the site-wide 3px outline instead of a ring, so buttons and
//   links show the same focus indicator. Tailwind 4's outline-none sets
//   --tw-outline-style:none, so focus needs outline-solid to draw at all; the
//   colour is set unfocused too, so transition-colors doesn't fade it in from
//   the white label colour.
// - Icons keep the site's 22px size unless a size class is given.
// - Text colour is !important on filled buttons: page rules such as
//   `.reading-aside a:hover { color }` would otherwise recolour the label.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm leading-[1.4] font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[5px] outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[22px]",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground! hover:border-primary-hover hover:bg-primary-hover",
        outline:
          "border-foreground bg-transparent text-foreground hover:border-primary-hover hover:bg-primary-hover hover:text-primary-foreground! aria-expanded:bg-muted",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-13 gap-3 px-5 py-3.5 max-[600px]:min-h-12 max-[600px]:gap-[9px] max-[600px]:px-4 max-[600px]:py-3 max-[600px]:text-xs",
        sm: "min-h-11 gap-3 px-4 py-2.5 text-xs max-[600px]:min-h-12 max-[600px]:py-3",
        icon: "size-11",
        "icon-sm": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
