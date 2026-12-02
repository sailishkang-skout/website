import type { Metadata } from "next";
import spec from "@/content/api/openapi-v1.json";
import { ApiReference } from "@/components/docs/ApiReference";

export const metadata: Metadata = {
  title: "API reference | Skout API docs",
  description:
    "Every Skout API endpoint: parameters, responses, errors, required scope and default credit cost.",
};

/** Built once at build time from the spec the backend generates (DOC-2); never hand-written. */
export const dynamic = "force-static";

export default function ApiReferencePage() {
  return <ApiReference spec={spec as unknown as Record<string, unknown>} />;
}
