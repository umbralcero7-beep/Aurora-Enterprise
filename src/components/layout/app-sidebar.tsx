"use client"

import * as React from "react"
import {
  Package,
  TrendingUp,
  FileText,
  Settings,
  Calculator,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Languages,
  Lightbulb,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/context/language-context"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function AppSidebar() {
  const pathname = usePathname()
  const { t, language, setLanguage } = useLanguage()

  const navigation = [
    {
      title: t.nav.dashboard,
      url: "/",
      icon: LayoutDashboard,
    },
    {
      title: t.nav.inventory,
      url: "/inventory",
      icon: Package,
      items: [
        { title: t.nav.products, url: "/inventory" },
        { title: t.nav.movements, url: "/inventory/movements" },
        { title: t.nav.categories, url: "/inventory/categories" },
      ],
    },
    {
      title: t.nav.costs,
      url: "/costs",
      icon: Calculator,
    },
    {
      title: t.nav.ai,
      url: "/ai",
      icon: TrendingUp,
      items: [
        { title: t.nav.demand, url: "/ai/demand" },
        { title: t.nav.anomalies, url: "/ai/anomalies" },
      ],
    },
    {
      title: t.nav.reports,
      url: "/reports",
      icon: FileText,
    },
    {
      title: t.nav.auditing,
      url: "/auditing",
      icon: ShieldCheck,
    },
    {
      title: t.nav.philosophy,
      url: "/philosophy",
      icon: Lightbulb,
    },
    {
      title: t.nav.settings,
      url: "/settings",
      icon: Settings,
    },
  ]

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Package className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            AURORA
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">{t.nav.management}</SidebarGroupLabel>
          <SidebarMenu>
            {navigation.map((item) => (
              <SidebarMenuItem key={item.title}>
                {item.items ? (
                  <>
                    <SidebarMenuButton 
                      tooltip={item.title}
                      isActive={pathname.startsWith(item.url)}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuSub>
                      {item.items.map((sub) => (
                        <SidebarMenuSubItem key={sub.title}>
                          <SidebarMenuSubButton asChild isActive={pathname === sub.url}>
                            <Link href={sub.url}>{sub.title}</Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </>
                ) : (
                  <SidebarMenuButton 
                    asChild 
                    tooltip={item.title}
                    isActive={pathname === item.url}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip={t.common.language}>
                  <Languages />
                  <span>{language === 'en' ? 'English' : 'Español'}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem onClick={() => setLanguage('en')}>
                  {t.common.english}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')}>
                  {t.common.spanish}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={t.nav.logout}>
              <LogOut className="text-destructive" />
              <span className="text-destructive">{t.nav.logout}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}