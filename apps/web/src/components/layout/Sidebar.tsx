'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dashboardItem, navSections } from '@/config/navigation';
import type { NavItem, NavSection } from '@/config/navigation';
import { ChevronDownIcon, LockIcon } from '@/components/icons';

function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

function sectionContainsActive(section: NavSection, pathname: string): boolean {
  return section.items.some((item) => isActive(item.href, pathname));
}

function SidebarItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(item.href, pathname);
  const Icon = item.icon;

  if (item.disabled) {
    return (
      <div className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-400 opacity-60">
        <Icon className="h-5 w-5 shrink-0" />
        <span>{item.label}</span>
        <LockIcon className="ml-auto h-3.5 w-3.5" />
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-50 text-blue-700'
          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span>{item.label}</span>
    </Link>
  );
}

function SidebarSection({ section, pathname }: { section: NavSection; pathname: string }) {
  const containsActive = sectionContainsActive(section, pathname);
  const [open, setOpen] = useState(containsActive);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600"
      >
        <span>{section.title}</span>
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${open ? '' : '-rotate-90'}`}
        />
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {section.items.map((item) => (
            <SidebarItem key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
        <Link href="/" className="text-xl font-bold tracking-tight" onClick={onClose}>
          GOV<span className="text-blue-600">.analytics</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-4 px-2 py-4">
        {/* Dashboard (top-level) */}
        <SidebarItem item={dashboardItem} pathname={pathname} />

        {/* Sections */}
        {navSections.map((section) => (
          <SidebarSection key={section.title} section={section} pathname={pathname} />
        ))}
      </nav>
    </div>
  );
}
