"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { API_DOCS_BASE } from "@/lib/api-docs";
import { DocsSidebar } from "./DocsSidebar";
import "./docs.css";

/**
 * Layout of /docs/api. Guides get the docs sidebar. The reference has its own sidebar (Scalar's), so
 * there the docs pages move to a select on top and the reference gets the full width.
 */
export function DocsShell({ children }: { children: React.ReactNode }) {
  const isReference = usePathname() === `${API_DOCS_BASE}/reference`;

  // Loads Scalar while a guide is being read, so opening the reference doesn't wait for it.
  useEffect(() => {
    const load = () => void import("@scalar/api-reference-react").catch(() => {});
    const timer = window.setTimeout(load, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      data-docs-root
      className={`mx-auto flex w-full gap-8 px-4 py-10 sm:px-6 lg:px-8 ${isReference ? "max-w-[1600px]" : "max-w-7xl"}`}
    >
      {!isReference && (
        <aside className="hidden w-56 shrink-0 lg:block">
          <DocsSidebar />
        </aside>
      )}
      <div className="min-w-0 flex-1">
        <div className={isReference ? "mb-6 max-w-sm" : "mb-6 lg:hidden"}>
          <DocsSidebar compact />
        </div>
        {children}
      </div>
    </div>
  );
}
