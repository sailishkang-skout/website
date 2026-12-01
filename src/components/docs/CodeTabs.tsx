"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export type CodeLang = "curl" | "node" | "python";
const LABEL: Record<CodeLang, string> = { curl: "curl", node: "Node.js", python: "Python" };

/** curl / Node / Python examples for one call (DOC-4). The chosen language is not remembered. */
export function CodeTabs({ examples }: { examples: Partial<Record<CodeLang, string>> }) {
  const langs = (Object.keys(LABEL) as CodeLang[]).filter((l) => examples[l]);
  const [lang, setLang] = useState<CodeLang>(langs[0] ?? "curl");
  const [copied, setCopied] = useState(false);
  const code = examples[lang] ?? "";

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-2">
        <div role="tablist" aria-label="Language" className="flex">
          {langs.map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={`px-3 py-2 text-xs font-medium ${lang === l ? "border-b-2 border-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {LABEL[l]}
            </button>
          ))}
        </div>
        <button
          aria-label="Copy code"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              setCopied(false);
            }
          }}
          className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** A single code block (no language tabs). */
export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="my-4 overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}
