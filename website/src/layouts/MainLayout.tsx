import { Outlet } from "react-router-dom";

import { ScrollToTop } from "../components/common/ScrollToTop";
import { SiteFooter } from "../components/storefront/SiteFooter";
import { SiteHeader } from "../components/storefront/SiteHeader";
import { GlobalStructuredData } from "../seo/GlobalStructuredData";

export const MainLayout = () => {
  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-hidden bg-cream text-slate-800">
      <ScrollToTop />
      <GlobalStructuredData />
      <SiteHeader />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
      <SiteFooter />
    </div>
  );
};
