import { Footer } from "./Footer";
import { Header } from "./Header";

/** Skip link, header and footer around the page. Also used by the 404 page. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <Header />
      <div id="main" tabIndex={-1} className="flex flex-1 scroll-mt-20 flex-col">
        {children}
      </div>
      <Footer />
    </>
  );
}
