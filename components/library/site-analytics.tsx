"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { capturePageview } from "../../lib/analytics-client";

export function SiteAnalytics() {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname || lastPage.current === pathname) return;
    lastPage.current = pathname;
    capturePageview();
  }, [pathname]);
  return null;
}
