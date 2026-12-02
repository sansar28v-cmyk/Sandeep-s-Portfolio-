import React from "react";

interface WireframeRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  reducedMotion?: boolean;
  label?: string;
}

/**
 * Lightweight structural wrapper. Section choreography and live wireframe
 * box dragging are driven by CursorController + SectionBuilder via [data-build].
 */
export const WireframeReveal: React.FC<WireframeRevealProps> = ({
  children,
  className = "",
}) => {
  return <div className={`relative ${className}`}>{children}</div>;
};
