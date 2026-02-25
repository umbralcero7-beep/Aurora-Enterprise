
"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Home,
  ShoppingCart,
  Clock,
  Receipt,
  FileText,
  Users,
  Settings,
  LogOut,
  Languages,
  Wrench
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useLanguage } from "@/context/language-context"
import { useAuth, useUser, useDoc, useFirestore } from "@/firebase"
import { doc } from "firebase/firestore"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Logo } from "@/components/ui/logo"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { user } = useUser()
  const { language, setLanguage } = useLanguage()

  const isSuperUser = user?.email?.toLowerCase() === 'umbralcero7@gmail.com';

  const userProfileRef = React.useMemo(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)
  
  const role = profile?.role || (isSuperUser ? 'SUPPORT' : 'WAITER');

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push('/login')
    }
  }

  const canAccess = (roles: string[]) => roles.includes(role) || role === 'SUPPORT';

  const navigation = [
    {
      title: "Reportes",
      url: "/reports",
      icon: Home,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE']
    },
    {
      title: "Dashboard",
      subtitle: "Vista General",
      url: "/",
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE', 'INVENTORY']
    },
    {
      title: "Punto de Servicio",
      url: "/pos",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT']
    },
    {
      title: "Flujo de Cocina",
      subtitle: "Comandas",
      url: "/orders",
      icon: Clock,
      roles: ['ADMIN', 'WAITER', 'SUPPORT']
    },
    {
      title: "Facturación CRM",
      url: "/invoices",
      icon: Receipt,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'FINANCE']
    },
    {
      title: "Control Fiscal",
      url: "/fiscal-control",
      icon: FileText,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'FINANCE']
    },
    {
      title: "Gestión de Personal",
      subtitle: "Autoridad",
      url: "/settings/users",
      icon: Users,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: "Configuración",
      url: "/settings",
      icon: Settings,
      roles: ['ADMIN', 'SUPPORT']
    },
  ]

  const filteredNavigation = navigation.filter(item => canAccess(item.roles))

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-100 bg-white">
      <SidebarHeader className="h-24 flex items-center px-6 border-b border-slate-50">
        <Logo className="scale-90" />
      </SidebarHeader>
      <SidebarContent className="px-2 pt-4">
        <SidebarGroup>
          <SidebarMenu className="gap-1">
            {filteredNavigation.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  tooltip={item.title}
                  isActive={pathname === item.url}
                  className="data-[active=true]:bg-slate-50 data-[active=true]:text-primary font-medium h-auto py-3 rounded-xl transition-all"
                >
                  <Link href={item.url} className="flex flex-col items-start !gap-0">
                    <div className="flex items-center gap-3">
                      <item.icon className={pathname === item.url ? "text-primary stroke-[2.5px]" : "text-slate-400 stroke-[2px]"} />
                      <span className="text-sm">{item.title}</span>
                    </div>
                    {item.subtitle && (
                      <span className="text-[10px] text-slate-400 ml-7 -mt-1 font-medium italic">
                        {item.subtitle}
                      </span>
                    )}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-50 p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:hidden">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm ring-1 ring-slate-100">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className={`${role === 'SUPPORT' ? 'bg-indigo-600' : 'bg-primary'} text-white text-xs font-bold`}>
                  {role === 'SUPPORT' ? <Wrench className="h-4 w-4" /> : (user?.displayName?.charAt(0).toUpperCase() || 'U')}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold truncate text-slate-900">{user?.displayName || "Usuario"}</span>
                <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">
                  {role}
                </span>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="Idioma" className="font-medium text-slate-600">
                  <Languages className="h-4 w-4 text-slate-400" />
                  <span>{language === 'en' ? 'English' : 'Español'}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 rounded-xl shadow-xl">
                <DropdownMenuItem onClick={() => setLanguage('en')} className="font-medium">English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')} className="font-medium">Español</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Salir" onClick={handleLogout} className="text-slate-500 hover:bg-slate-50 hover:text-destructive">
              <LogOut className="h-4 w-4" />
              <span className="font-bold text-xs">Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
