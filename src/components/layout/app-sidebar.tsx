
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
  Wrench,
  ShieldCheck,
  Zap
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
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { user } = useUser()
  const { language, setLanguage, t } = useLanguage()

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
      title: t.nav.reports,
      url: "/reports",
      icon: Home,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE']
    },
    {
      title: t.nav.dashboard,
      subtitle: "Vista General",
      url: "/",
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE', 'INVENTORY']
    },
    {
      title: t.nav.pos,
      url: "/pos",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT']
    },
    {
      title: t.nav.orders,
      subtitle: "Comandas",
      url: "/orders",
      icon: Clock,
      roles: ['ADMIN', 'WAITER', 'SUPPORT']
    },
    {
      title: t.nav.invoices,
      url: "/invoices",
      icon: Receipt,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'FINANCE']
    },
    {
      title: t.nav.fiscalControl,
      url: "/fiscal-control",
      icon: FileText,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'FINANCE']
    },
    {
      title: t.nav.users,
      subtitle: "Autoridad",
      url: "/settings/users",
      icon: Users,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: t.nav.settings,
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
                  className="data-[active=true]:bg-slate-50 data-[active=true]:text-primary font-medium h-12 rounded-xl transition-all"
                >
                  <Link href={item.url} className="flex items-center gap-3">
                    <item.icon className={pathname === item.url ? "text-primary stroke-[2.5px]" : "text-slate-400 stroke-[2px]"} />
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-bold">{item.title}</span>
                      {item.subtitle && (
                        <span className="text-[10px] text-slate-400 font-medium">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-50 p-6 space-y-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t.common.stayConnected}</span>
            </div>
            <Switch defaultChecked className="scale-75 data-[state=checked]:bg-primary" />
          </div>
          
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-3">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Conexión Segura</span>
          </div>
        </div>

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
