"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Clock,
  Receipt,
  FileText,
  Users,
  Settings,
  LogOut,
  Languages,
  Package,
  TrendingUp,
  ChevronDown,
  Heart,
  Puzzle,
  RefreshCw,
  Truck,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  Store,
  ClipboardList,
  Globe,
  ShieldCheck,
  ShoppingCart,
  Bell,
  ChefHat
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
import { useAuth, useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase"
import { doc, collection, query, where, limit, orderBy } from "firebase/firestore"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Logo } from "@/components/ui/logo"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { user } = useUser()
  const { language, setLanguage, t } = useLanguage()
  const [isOnline, setIsOnline] = React.useState<boolean | null>(null)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true)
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
  
  // SUPPORT Role Logic: Email match OR explicitly set role
  const role = isSuperUser ? 'SUPPORT' : (profile?.role || 'WAITER');
  const isSupport = role === 'SUPPORT';
  const businessId = profile?.businessId || (isSuperUser ? 'global' : null);
  
  const venueDisplay = isSupport ? "Aurora Global HQ" : (profile?.assignedVenue || "Aurora Sede Central");

  // Notification Listener: Super User sees everything, others see venue-only
  const notificationsRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "notifications"), where("status", "==", "unread"), limit(5))
    if (!businessId) return null
    return query(
      collection(db, "notifications"), 
      where("businessId", "==", businessId),
      where("status", "==", "unread"),
      orderBy("createdAt", "desc"),
      limit(5)
    )
  }, [db, businessId, isSupport])

  const { data: unreadNotifications } = useCollection(notificationsRef)
  const hasNotifications = unreadNotifications && unreadNotifications.length > 0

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
      title: t.nav.waiterOrders,
      url: "/pos?tab=menu",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'SUPPORT'],
      alert: hasNotifications
    },
    {
      title: t.nav.pos,
      url: "/pos?tab=billing",
      icon: ClipboardList,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT']
    },
    {
      title: t.nav.menu,
      url: "/menu",
      icon: UtensilsCrossed,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT', 'RECEPTIONIST', 'CHEF']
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
      icon: ChefHat,
      roles: ['ADMIN', 'WAITER', 'SUPPORT', 'CHEF']
    },
    {
      title: t.nav.products,
      url: "/inventory",
      icon: Package,
      roles: ['ADMIN', 'SUPPORT', 'INVENTORY', 'CHEF']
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
      title: "Sedes",
      url: "/settings/venues",
      icon: Globe,
      roles: ['SUPPORT']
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
  ], [t, role, hasNotifications])

  const filteredNavigation = React.useMemo(() => 
    navigation.filter(item => item.roles.includes(role)),
    [navigation, role]
  );

  if (!mounted) return null;

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-100 bg-white">
      <SidebarHeader className="h-24 md:h-32 flex flex-col items-center justify-center px-4 md:px-6 border-b border-slate-50 gap-2 md:gap-4 overflow-hidden">
        <Logo className="scale-75 md:scale-90" />
        <div className="flex items-center gap-2 bg-slate-50 px-3 md:px-4 py-1.5 rounded-full border border-slate-100 w-full justify-between group-data-[collapsible=icon]:hidden">
          <div className="flex items-center gap-2 overflow-hidden">
            {isSupport ? <ShieldCheck className="h-3.5 w-3.5 text-secondary shrink-0" /> : <Store className="h-3.5 w-3.5 text-primary shrink-0" />}
            <span className="text-[8px] md:text-[9px] font-black uppercase text-slate-900 truncate tracking-tighter">{venueDisplay}</span>
          </div>
          {isSupport && <ChevronDown className="h-2.5 w-2.5 text-slate-300" />}
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 pt-4 md:pt-6">
        <SidebarGroup>
          <SidebarMenu key={role} className="gap-1 md:gap-2">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.url.split('?')[0];
              return (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild 
                    tooltip={item.title}
                    isActive={isActive}
                    className="data-[active=true]:bg-primary/5 data-[active=true]:text-primary font-bold h-10 md:h-12 rounded-xl md:rounded-2xl transition-all relative"
                  >
                    <Link href={item.url} className="flex items-center gap-3 md:gap-4 px-3 md:px-4">
                      <div className="relative">
                        <item.icon className={isActive ? "text-primary stroke-[2.5px] h-4 w-4 md:h-5 md:w-5" : "text-slate-400 stroke-[2px] h-4 w-4 md:h-5 md:w-5"} />
                        {item.alert && (
                          <span className="absolute -top-1 -right-1 h-2 w-2 bg-destructive rounded-full animate-pulse" />
                        )}
                      </div>
                      <span className="text-[10px] md:text-xs uppercase tracking-widest font-bold group-data-[collapsible=icon]:hidden">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-50 p-4 md:p-6 space-y-4 md:space-y-6 bg-slate-50/30">
        <div className="flex flex-col gap-4 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <RefreshCw className={cn("h-4 w-4", isOnline !== false ? "text-emerald-500 animate-spin-slow" : "text-orange-500")} />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                {isOnline !== false ? "Cloud Sync" : "Modo Offline"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isOnline !== false ? <Wifi className="h-3 w-3 text-emerald-500" /> : <WifiOff className="h-3 w-3 text-orange-500" />}
            </div>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 bg-white rounded-xl md:rounded-2xl border border-slate-100 shadow-sm group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:border-none group-data-[collapsible=icon]:shadow-none">
              <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-white shadow-sm ring-1 ring-slate-100">
                <AvatarFallback className={cn("text-white text-[10px] md:text-xs font-black uppercase", isSupport ? 'bg-secondary' : 'bg-primary')}>
                  {user?.displayName?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
                <span className="text-[10px] md:text-xs font-bold truncate text-slate-900 uppercase tracking-tighter">{user?.displayName || "Usuario"}</span>
                <Badge variant="outline" className="text-[6px] md:text-[7px] font-black uppercase px-1 md:px-2 py-0 h-3 md:h-4 border-slate-200 text-slate-400 w-fit">
                  {role}
                </Badge>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem className="mt-2 md:mt-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="Idioma" className="font-black text-[9px] md:text-[10px] uppercase tracking-widest text-slate-500 hover:bg-white h-9 md:h-10">
                  <Languages className="h-4 w-4" />
                  <span className="font-bold group-data-[collapsible=icon]:hidden">{language === 'en' ? 'EN' : 'ES'}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40 rounded-xl shadow-2xl border-slate-100 p-1 bg-white">
                <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold text-[10px] md:text-xs rounded-lg py-2 cursor-pointer">English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')} className="font-bold text-[10px] md:text-xs rounded-lg py-2 cursor-pointer">Español</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Salir" onClick={handleLogout} className="text-slate-400 hover:bg-destructive/5 hover:text-destructive font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-colors h-9 md:h-10">
              <LogOut className="h-4 w-4" />
              <span className="font-bold group-data-[collapsible=icon]:hidden">Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
