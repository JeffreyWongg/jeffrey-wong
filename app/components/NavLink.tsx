"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** A menu link that knows when it's the current page. The resume is a file, so it stays an ordinary link. */
export default function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const here = usePathname();
  if (href.endsWith(".pdf")) {
    return (
      <a href={href} className={className} target="_blank">
        {children}
      </a>
    );
  }
  const current = href === here ? "page" : href !== "/" && here.startsWith(`${href}/`) ? "true" : undefined;
  return (
    <Link href={href} className={className} aria-current={current}>
      {children}
    </Link>
  );
}
