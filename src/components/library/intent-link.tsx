"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/** Large catalogues warm only the destinations a visitor points at or focuses. */
export function IntentLink({ onMouseEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  return <Link {...props} prefetch={intent ? null : false} onMouseEnter={event => { setIntent(true); onMouseEnter?.(event); }} onFocus={event => { setIntent(true); onFocus?.(event); }} />;
}
