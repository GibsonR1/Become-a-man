"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./Button";
import { Tooltip } from "./Tooltip";

const SIZE = { md: "size-11 px-0", lg: "size-13 px-0" } as const;

export interface IconButtonProps extends Omit<
  ButtonProps,
  "children" | "leftIcon" | "rightIcon" | "size" | "fullWidth" | "asChild"
> {
  /** The accessible name, also shown in a tooltip. Required: an icon alone has no name. */
  readonly label: string;
  readonly icon: ReactNode;
  /** md is 44 px, lg is 52 px. Icon buttons are never smaller than 44 px. */
  readonly size?: keyof typeof SIZE;
  readonly tooltipSide?: "top" | "right" | "bottom" | "left";
}

/** An icon-only action with a required label. */
export function IconButton({
  label,
  icon,
  size = "md",
  variant = "ghost",
  tooltipSide = "top",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip content={label} side={tooltipSide}>
      <Button aria-label={label} variant={variant} className={cn(SIZE[size], className)} {...props}>
        <span aria-hidden="true" className="inline-flex [&_svg]:size-5">
          {icon}
        </span>
      </Button>
    </Tooltip>
  );
}
