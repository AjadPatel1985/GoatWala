import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";

import { logoSrc, projectName } from "../../constants/branding";
import { MAIN_NAV, isNavGroupActive, type NavGroup } from "../../config/navigation";

function NavDropdown({
  group,
  active,
  onNavigate,
}: {
  group: NavGroup;
  active: boolean;
  onNavigate: () => void;
}) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLeaveTimer = () => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  };

  const scheduleClose = () => {
    clearLeaveTimer();
    leaveTimer.current = setTimeout(() => setOpen(false), 180);
  };

  const openMenu = () => {
    clearLeaveTimer();
    setOpen(true);
  };

  useEffect(() => {
    return () => clearLeaveTimer();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const triggerClass = `inline-flex min-h-[44px] items-center gap-1 border-b-2 px-2.5 py-2.5 text-sm font-medium tracking-tight transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-gold-500/30 focus-visible:ring-offset-2 rounded-t-md xl:px-3 ${
    active || open
      ? "border-gold-600 text-gold-900"
      : "border-transparent text-stone-600 hover:border-stone-200 hover:text-brand-900"
  }`;

  if (!group.children?.length) return null;

  return (
    <div className="relative" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
      <button
        type="button"
        className={triggerClass}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        {group.label}
        <ChevronDown
          size={16}
          className={`shrink-0 text-stone-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <div
        className={`absolute left-1/2 top-full z-50 w-[min(320px,calc(100vw-2rem))] -translate-x-1/2 pt-2 transition ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0 pointer-events-none"
        }`}
        onMouseEnter={openMenu}
        onMouseLeave={scheduleClose}
      >
        <div className="overflow-hidden rounded-xl border border-stone-200/90 bg-white py-2 shadow-xl shadow-stone-900/10 ring-1 ring-stone-900/5">
          <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
            {group.label}
          </p>
          <ul className="max-h-[min(70vh,360px)] overflow-y-auto">
            {group.children.map((child) => (
              <li key={child.to}>
                <Link
                  to={child.to}
                  onClick={() => {
                    onNavigate();
                    setOpen(false);
                  }}
                  className="block px-4 py-2.5 transition hover:bg-brand-50"
                >
                  <span className="block text-sm font-semibold text-stone-900">{child.label}</span>
                  {child.description ? (
                    <span className="mt-0.5 block text-xs leading-snug text-stone-500">{child.description}</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MobileNavSection({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(isNavGroupActive(group, pathname));
  const active = isNavGroupActive(group, pathname);

  if (!group.children?.length && group.to) {
    return (
      <NavLink
        to={group.to}
        end={group.end ?? false}
        onClick={onNavigate}
        className={() =>
          `block px-4 py-3.5 text-sm font-medium transition ${
            active ? "bg-brand-50 text-gold-900" : "text-stone-700 hover:bg-stone-50"
          }`
        }
      >
        {group.label}
      </NavLink>
    );
  }

  return (
    <div className="border-b border-stone-100 last:border-b-0">
      <button
        type="button"
        className={`flex w-full min-h-[48px] items-center justify-between px-4 py-3.5 text-left text-sm font-medium transition ${
          active ? "bg-brand-50/80 text-gold-900" : "text-stone-800 hover:bg-stone-50"
        }`}
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {group.label}
        <ChevronDown
          size={18}
          className={`shrink-0 text-stone-400 transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {expanded ? (
        <ul className="border-t border-stone-100 bg-stone-50/60 pb-2">
          {group.children?.map((child) => (
            <li key={child.to}>
              <Link
                to={child.to}
                onClick={onNavigate}
                className="block px-6 py-2.5 text-sm text-stone-700 transition hover:bg-white hover:text-gold-900"
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export const SiteHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    closeMobile();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const navLink = (active: boolean) =>
    `relative inline-flex min-h-[44px] items-center border-b-2 px-2.5 py-2.5 text-sm font-medium tracking-tight transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-gold-500/30 focus-visible:ring-offset-2 rounded-t-md xl:px-3 ${
      active
        ? "border-gold-600 text-gold-900"
        : "border-transparent text-stone-600 hover:border-stone-200 hover:text-brand-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-3 py-2.5 lg:grid-cols-[auto_1fr_auto] lg:gap-6">
          {/* Logo */}
          <div className="flex min-w-0 items-center gap-2 justify-self-start sm:gap-3">
            <button
              type="button"
              className="inline-flex shrink-0 rounded-lg border border-stone-200/90 bg-white p-2 text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50 lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
              <span className="sr-only">Toggle menu</span>
            </button>

            <Link to="/" className="flex min-w-0 items-center rounded-lg transition hover:opacity-90">
              <img
                src={logoSrc}
                alt={projectName}
                className="h-11 w-auto max-w-[140px] shrink-0 rounded-md object-contain sm:h-12 sm:max-w-[160px] lg:h-14 lg:max-w-[180px]"
                width={180}
                height={56}
              />
            </Link>
          </div>

          {/* Desktop nav */}
          <nav
            className="hidden min-w-0 items-end justify-center justify-self-center lg:flex"
            aria-label="Primary"
          >
            <div className="flex min-w-0 flex-wrap items-end justify-center gap-0 border-b border-stone-200/70">
              {MAIN_NAV.map((group) => {
                const active = isNavGroupActive(group, pathname);

                if (group.children?.length) {
                  return (
                    <NavDropdown key={group.id} group={group} active={active} onNavigate={closeMobile} />
                  );
                }

                if (!group.to) return null;

                return (
                  <NavLink
                    key={group.id}
                    to={group.to}
                    end={group.end}
                    className={() => navLink(active)}
                  >
                    {group.label}
                  </NavLink>
                );
              })}
            </div>
          </nav>

          {/* Spacer balances logo width so nav stays centered on desktop */}
          <div className="hidden w-[140px] shrink-0 lg:block xl:w-[180px]" aria-hidden />
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-stone-900/50 backdrop-blur-sm lg:hidden"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      ) : null}

      {/* Mobile drawer */}
      <div
        id="mobile-menu"
        className={`fixed inset-y-0 right-0 z-30 flex w-[min(100%,320px)] flex-col border-l border-stone-200 bg-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <span className="text-sm font-semibold text-stone-900">Menu</span>
          <button
            type="button"
            onClick={closeMobile}
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100"
            aria-label="Close menu"
          >
            <X size={22} aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <nav aria-label="Mobile primary" className="py-2">
            {MAIN_NAV.map((group) => (
              <MobileNavSection
                key={group.id}
                group={group}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};
