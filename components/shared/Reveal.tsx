"use client";

import * as React from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  delay?: 0 | 100 | 200 | 300 | 400 | 500;
  variant?: "fade-up" | "fade" | "slide-left" | "slide-right";
};

const VARIANT_CLASS = {
  "fade-up": "fade-in-up",
  fade: "fade-in",
  "slide-left": "slide-in-left",
  "slide-right": "slide-in-right",
} as const;

export function Reveal({
  children,
  className,
  delay = 0,
  variant = "fade-up",
  ...rest
}: Props) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn(inView && VARIANT_CLASS[variant], delay && `delay-${delay}`, className)}
      {...rest}
    >
      {children}
    </div>
  );
}
