"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { API_DOCS_NAV } from "@/lib/api-docs";

/** Sidebar for /docs/api. `compact` is the small-screen version (a select). */
export function DocsSidebar({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const items = API_DOCS_NAV.flatMap((s) => s.items);

  if (compact) {
    return (
      <select
        aria-label="API docs pages"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        value={items.find((i) => i.href === pathname)?.href ?? items[0]!.href}
        aria-busy={pending}
        onChange={(e) => {
          const href = e.target.value;
          // A transition keeps the current page on screen until the next one is ready.
          startTransition(() => router.push(href));
        }}
      >
        {items.map((i) => (
          <option key={i.href} value={i.href}>
            {i.title}
          </option>
        ))}
      </select>
    );
  }

  return (
    <nav
      aria-label="API docs"
      className="sticky top-24 max-h-[calc(100dvh-7rem)] space-y-6 overflow-y-auto text-sm"
    >
      {API_DOCS_NAV.map((s) => (
        <div key={s.section}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {s.section}
          </p>
          <ul className="space-y-1">
            {s.items.map((i) => {
              const active = pathname === i.href;
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-md px-2 py-1.5 ${active ? "bg-accent/10 font-semibold text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    {i.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
