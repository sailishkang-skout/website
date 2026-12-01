"use client";

import { useEffect } from "react";
import { crossesDocsBoundary } from "@/lib/docs-boundary";

/** Makes links into or out of /docs a full page load, so each page gets its own CSP (PAPI-105). */
export function DocsBoundary() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link?.href || (link.target && link.target !== "_self")) return;
      if (link.hasAttribute("download")) return;
      if (!crossesDocsBoundary(window.location.href, link.href)) return;
      e.preventDefault(); // next/link leaves a prevented click alone
      window.location.assign(link.href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
