import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { SiteAiChat } from "@/components/site/SiteAiChat";
import { DocsBoundary } from "@/components/docs/DocsBoundary";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageViewTracker />
      <DocsBoundary />
      <Header />
      <main>{children}</main>
      <Footer />
      <SiteAiChat />
    </>
  );
}
