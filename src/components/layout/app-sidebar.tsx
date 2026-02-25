
"use client"

import * as React from "react"
import {
  LayoutDashboard,
  ShoppingCart,
  Clock,
  Receipt,
  FileText,
  Users,
  Settings,
  LogOut,
  Languages,
  ShieldCheck,
  Package,
  TrendingUp,
  MapPin,
  ChevronDown,
  Heart,
  Puzzle,
  RefreshCw,
  Truck,
  UtensilsCrossed,
  Wifi,
  WifiOff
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
import { useAuth, useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase"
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
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { user } = useUser()
  const { language, setLanguage, t } = useLanguage()
  const [isOnline, setIsOnline] = React.useState(true)

  React.useEffect(() => {
    setIsOnline(navigator.onLine)
    const handleStatus = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', handleStatus)
    window.addEventListener('offline', handleStatus)
    return () => {
      window.removeEventListener('online', handleStatus)
      window.removeEventListener('offline', handleStatus)
    }
  }, [])

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)
  
  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';
  const role = profile?.role || (isSuperUser ? 'SUPPORT' : 'WAITER');
  const venue = profile?.assignedVenue || "Sede Central";

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push('/login')
    }
  }

  const navigation = React.useMemo(() => [
    {
      title: t.nav.reports,
      url: "/reports",
      icon: TrendingUp,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE']
    },
    {
      title: t.nav.dashboard,
      url: "/",
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SUPPORT', 'FINANCE', 'INVENTORY', 'RECEPTIONIST']
    },
    {
      title: t.nav.pos,
      url: "/pos",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT', 'RECEPTIONIST']
    },
    {
      title: t.nav.menu,
      url: "/menu",
      icon: UtensilsCrossed,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT', 'RECEPTIONIST']
    },
    {
      title: t.nav.deliveries,
      url: "/deliveries",
      icon: Truck,
      roles: ['ADMIN', 'RECEPTIONIST', 'SUPPORT']
    },
    {
      title: t.nav.customers,
      url: "/customers",
      icon: Heart,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT', 'RECEPTIONIST']
    },
    {
      title: t.nav.orders,
      url: "/orders",
      icon: Clock,
      roles: ['ADMIN', 'WAITER', 'SUPPORT']
    },
    {
      title: t.nav.products,
      url: "/inventory",
      icon: Package,
      roles: ['ADMIN', 'SUPPORT', 'INVENTORY']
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
      title: t.nav.marketplace,
      url: "/marketplace",
      icon: Puzzle,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: t.nav.users,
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
  ], [t])

  const filteredNavigation = React.useMemo(() => 
    navigation.filter(item => item.roles.includes(role) || role === 'SUPPORT'),
    [navigation, role]
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-100 bg-white">
      <SidebarHeader className="h-32 flex flex-col items-center justify-center px-6 border-b border-slate-50 gap-4">
        <Logo className="scale-90" />
        <div className="flex items-center gap-2 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100 w-full justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <MapPin className="h-3 w-3 text-primary shrink-0" />
            <span className="text-[9px] font-black uppercase text-slate-500 truncate tracking-tighter">{venue}</span>
          </div>
          {isSuperUser && <ChevronDown className="h-3 w-3 text-slate-300" />}
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 pt-6">
        <SidebarGroup>
          <SidebarMenu key={role} className="gap-2">
            {filteredNavigation.map((item) => (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton 
                  asChild 
                  tooltip={item.title}
                  isActive={pathname === item.url}
                  className="data-[active=true]:bg-primary/5 data-[active=true]:text-primary font-bold h-12 rounded-2xl transition-all"
                >
                  <Link href={item.url} className="flex items-center gap-4 px-4">
                    <item.icon className={pathname === item.url ? "text-primary stroke-[2.5px] h-5 w-5" : "text-slate-400 stroke-[2px] h-5 w-5"} />
                    <span className="text-xs uppercase tracking-widest font-bold">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-50 p-6 space-y-6 bg-slate-50/30">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <RefreshCw className={cn("h-4 w-4", isOnline ? "text-emerald-500 animate-spin-slow" : "text-orange-500")} />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                {isOnline ? "Cloud Sync" : "Modo Offline"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isOnline ? <Wifi className="h-3 w-3 text-emerald-500" /> : <WifiOff className="h-3 w-3 text-orange-500" />}
            </div>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 bg-white rounded-2xl border border-slate-100 shadow-sm group-data-[collapsible=icon]:hidden">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm ring-1 ring-slate-100">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className={`${role === 'SUPPORT' ? 'bg-secondary' : 'bg-primary'} text-white text-xs font-black uppercase`}>
                  {user?.displayName?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold truncate text-slate-900 uppercase tracking-tighter">{user?.displayName || "Usuario"}</span>
                <Badge variant="outline" className="text-[7px] font-black uppercase px-2 py-0 h-4 border-slate-200 text-slate-400 w-fit">
                  {role}
                </Badge>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem className="mt-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="Idioma" className="font-black text-[10px] uppercase tracking-widest text-slate-500 hover:bg-white h-10">
                  <Languages className="h-4 w-4" />
                  <span className="font-bold">{language === 'en' ? 'English' : 'Español'}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 rounded-[1.5rem] shadow-2xl border-slate-100 p-2">
                <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold text-xs rounded-xl py-2 cursor-pointer">English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')} className="font-bold text-xs rounded-xl py-2 cursor-pointer">Español</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Salir" onClick={handleLogout} className="text-slate-400 hover:bg-destructive/5 hover:text-destructive font-black text-[10px] uppercase tracking-widest transition-colors h-10">
              <LogOut className="h-4 w-4" />
              <span className="font-bold">Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
