"use client";

import React from "react";
import { EditorialText } from "./EditorialText";

interface DotExpandButtonProps {
  label: string;
  hoverLabel: string;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

/**
 * Vermilion pill CTA with a cream right-hand dot that expands via clip-path
 * on hover/focus to invert the entire pill.
 */
export function DotExpandButton({
  label,
  hoverLabel,
  href = "#work",
  onClick,
  className = "",
}: DotExpandButtonProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`button-097 w-full md:w-auto ${className}`}
    >
      <span className="button-097__layer button-097__default">
        <span className="button-097__text">
          <EditorialText text={label} />
        </span>
      </span>
      <span className="button-097__layer button-097__hover" aria-hidden="true">
        <span className="button-097__text">
          <EditorialText text={hoverLabel} />
        </span>
      </span>
    </a>
  );
}
