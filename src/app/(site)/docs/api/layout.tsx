import { DocsSidebar } from "@/components/docs/DocsSidebar";

/** /docs/api: the Skout API docs (PAPI-102). A sidebar of guides plus the generated reference. */
export default function ApiDocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <aside className="hidden w-56 shrink-0 lg:block">
        <DocsSidebar />
      </aside>
      <div className="min-w-0 flex-1">
        <div className="mb-6 lg:hidden">
          <DocsSidebar compact />
        </div>
        {children}
      </div>
    </div>
  );
}
