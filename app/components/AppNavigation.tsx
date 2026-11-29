"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, House, type LucideIcon } from "lucide-react";

type NavigationItem = {
  href: "/" | "/discover" | "/matches";
  label: string;
  icon: LucideIcon;
};

const navigationItems: NavigationItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: Heart },
];

export default function AppNavigation() {
  const pathname = usePathname();

  const isActive = (href: NavigationItem["href"]) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="hidden h-16 border-b-2 border-charcoal bg-white md:block">
        <nav
          className="mx-auto flex h-full max-w-6xl items-center justify-between px-8"
          aria-label="Primary navigation"
        >
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-charcoal"
            aria-label="Coy Discover home"
          >
            Coy <span className="text-accent">Discover</span>
          </Link>

          <div className="flex items-center gap-2">
            {navigationItems.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "hard-shadow-control flex h-10 items-center gap-2 border-2 border-charcoal bg-accent px-4 text-sm font-semibold text-charcoal"
                      : "hard-shadow-control flex h-10 items-center gap-2 border-2 border-charcoal bg-white px-4 text-sm font-semibold text-charcoal hover:bg-input-surface"
                  }
                >
                  <Icon size={18} strokeWidth={2.25} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-charcoal bg-white px-2 pt-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)] md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          {navigationItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "hard-shadow-control flex min-h-12 flex-col items-center justify-center border-2 border-charcoal bg-input-surface text-[0.7rem] font-semibold text-charcoal"
                    : "hard-shadow-control flex min-h-12 flex-col items-center justify-center border-2 border-charcoal bg-white text-[0.7rem] font-semibold text-charcoal"
                }
              >
                <Icon
                  size={18}
                  strokeWidth={2.25}
                  className={active ? "text-accent" : "text-charcoal"}
                  aria-hidden="true"
                />
                <span className="mt-0.5">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
