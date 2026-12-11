"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ClockIcon, type IconProps } from "@/components/ui/icons";
import {
  CalendarIcon,
  ChefHatIcon,
  HomeIcon,
  ListIcon,
  MessageIcon,
  PencilIcon,
  ReceiptIcon,
} from "./nav-icons";
import { PANEL_SECTIONS, panelHref, type PanelSlug } from "./sections";

const ICONS: Record<PanelSlug, ComponentType<IconProps>> = {
  "": HomeIcon,
  modificar: PencilIcon,
  comentarios: MessageIcon,
  "abrir-cerrar": ClockIcon,
  reservas: CalendarIcon,
  menu: ListIcon,
  pedidos: ReceiptIcon,
  cocina: ChefHatIcon,
};

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Panel del negocio" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {PANEL_SECTIONS.map(({ slug, label }) => {
        const href = panelHref(slug);
        const active = pathname === href;
        const Icon = ICONS[slug];

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 shrink-0 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-ink transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              active ? "bg-[#e4e6d4]" : "hover:bg-ink/5",
            )}
          >
            <Icon className="size-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
