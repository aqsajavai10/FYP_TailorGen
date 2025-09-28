"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "@/lib/utils"

interface DualRangeSliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  formatValue?: (value: number) => string
  showValues?: boolean
}

const DualRangeSlider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, DualRangeSliderProps>(
  ({ className, formatValue, showValues = true, ...props }, ref) => {
    const formatDisplayValue = formatValue || ((value: number) => `${value}`)

    return (
      <div className="space-y-4">
        <SliderPrimitive.Root
          ref={ref}
          className={cn("relative flex w-full touch-none select-none items-center", className)}
          {...props}
        >
          <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20">
            <SliderPrimitive.Range className="absolute h-full bg-primary" />
          </SliderPrimitive.Track>
          <SliderPrimitive.Thumb className="block h-5 w-5 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
          <SliderPrimitive.Thumb className="block h-5 w-5 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" />
        </SliderPrimitive.Root>

        {showValues && props.value && Array.isArray(props.value) && (
          <div className="flex items-center justify-between text-sm">
            <div className="font-medium">{formatDisplayValue(props.value[0])}</div>
            <div className="font-medium">{formatDisplayValue(props.value[1])}</div>
          </div>
        )}
      </div>
    )
  },
)

DualRangeSlider.displayName = "DualRangeSlider"

export { DualRangeSlider }
