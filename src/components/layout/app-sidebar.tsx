
"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Receipt,
  FileText,
  Users,
  Settings,
  LogOut,
  Languages,
  Package,
  TrendingUp,
  ChevronDown,
  Puzzle,
  RefreshCw,
  Truck,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  Store,
  Globe,
  ShieldCheck,
  ShoppingCart,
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
  useSidebar
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useLanguage } from "@/context/language-context"
import { useAuth, useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase"
import { doc, collection, query, where, limit } from "firebase/firestore"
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
  const { state } = useSidebar()
  const { language, setLanguage, t } = useLanguage()
  const [isOnline, setIsOnline] = React.useState<boolean>(true)
  const [mounted, setMounted] = React.useState(false)

  const isCollapsed = state === "collapsed"

  React.useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine)
      
      const handleStatus = () => setIsOnline(navigator.onLine)
      const handleSimulatedOffline = (e: any) => {
        setIsOnline(!e.detail.offline)
      }

      window.addEventListener('online', handleStatus)
      window.addEventListener('offline', handleStatus)
      window.addEventListener('aurora:toggle-offline' as any, handleSimulatedOffline)

      return () => {
        window.removeEventListener('online', handleStatus)
        window.removeEventListener('offline', handleStatus)
        window.removeEventListener('aurora:toggle-offline' as any, handleSimulatedOffline)
      }
    }
  }, [])

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)
  
  const emailLower = user?.email?.toLowerCase();
  // PROTOCOLO AURORA: Única cuenta de Súper Usuario permitida
  const isSuperUser = emailLower === 'umbralcero7@gmail.com';
  
  // PROTOCOLO DE AUTORIDAD: El Super Usuario ve todo (SUPPORT), 
  // los demás usuarios respetan el rol asignado en su perfil de Aurora.
  const role = isSuperUser ? 'SUPPORT' : (profile?.role || 'WAITER');
  const isSupport = role === 'SUPPORT';
  const businessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  
  const venueDisplay = isSupport ? "Aurora Global HQ" : (profile?.assignedVenue || "Aurora Sede Central");

  const userDisplayName = (profile?.displayName || user?.displayName || user?.email?.split('@')[0] || "USUARIO").toUpperCase();

  const notificationsRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "notifications"), where("status", "==", "unread"), limit(10))
    if (!businessId) return null
    return query(
      collection(db, "notifications"), 
      where("businessId", "==", businessId),
      where("status", "==", "unread"),
      limit(10)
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
      url: "/comandas",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'SUPPORT'],
      alert: hasNotifications
    },
    {
      title: t.nav.pos,
      url: "/pos",
      icon: Receipt,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT']
    },
    {
      title: t.nav.menu,
      url: "/menu",
      icon: UtensilsCrossed,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'RECEPTIONIST', 'CHEF']
    },
    {
      title: t.nav.deliveries,
      url: "/deliveries",
      icon: Truck,
      roles: ['ADMIN', 'RECEPTIONIST', 'SUPPORT']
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
      icon: FileText,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT', 'FINANCE']
    },
    {
      title: t.nav.fiscalControl,
      url: "/fiscal-control",
      icon: ShieldCheck,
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
      <SidebarHeader className={cn(
        "flex flex-col items-center justify-center border-b border-slate-50 gap-4 overflow-hidden transition-all duration-300",
        isCollapsed ? "h-20 px-0" : "h-24 md:h-32 px-4 md:px-6"
      )}>
        {!isCollapsed ? (
          <>
            <Logo className="scale-75 md:scale-90" />
            <div className="flex items-center gap-2 bg-slate-50 px-3 md:px-4 py-1.5 rounded-full border border-slate-100 w-full justify-between">
              <div className="flex items-center gap-2 overflow-hidden">
                {isSupport ? <ShieldCheck className="h-3.5 w-3.5 text-secondary shrink-0" /> : <Store className="h-3.5 w-3.5 text-primary shrink-0" />}
                <span className="text-[8px] md:text-[9px] font-black uppercase text-slate-900 truncate tracking-tighter">{venueDisplay}</span>
              </div>
              {isSupport && <ChevronDown className="h-2.5 w-2.5 text-slate-300" />}
            </div>
          </>
        ) : (
          <Logo iconOnly className="scale-110" />
        )}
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
                    className={cn(
                      "data-[active=true]:bg-primary/5 data-[active=true]:text-primary font-bold transition-all relative",
                      isCollapsed ? "h-12 w-12 mx-auto justify-center rounded-xl" : "h-12 md:h-14 rounded-xl md:rounded-2xl"
                    )}
                  >
                    <Link href={item.url} className={cn(
                      "flex items-center",
                      isCollapsed ? "justify-center p-0" : "gap-3 md:gap-4 px-3 md:px-4"
                    )}>
                      <div className="relative">
                        <item.icon className={cn(
                          isActive ? "text-primary stroke-[2.5px]" : "text-slate-400 stroke-[2px]",
                          isCollapsed ? "h-6 w-6" : "h-5 w-5 md:h-6 md:w-6"
                        )} />
                        {item.alert && (
                          <span className={cn(
                            "absolute bg-destructive rounded-full border-2 border-white animate-pulse",
                            isCollapsed ? "-top-0.5 -right-0.5 h-3 w-3" : "-top-1 -right-1 h-2.5 w-2.5"
                          )} />
                        )}
                      </div>
                      {!isCollapsed && (
                        <span className="text-[11px] md:text-xs uppercase tracking-widest font-black truncate">{item.title}</span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={cn(
        "border-t border-slate-50 space-y-4 bg-slate-50/30 transition-all duration-300",
        isCollapsed ? "p-2 items-center" : "p-4 md:p-6"
      )}>
        {!isCollapsed && (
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
        )}

        <SidebarMenu className={isCollapsed ? "items-center" : ""}>
          <SidebarMenuItem>
            <div className={cn(
              "flex items-center bg-white rounded-2xl border border-slate-100 shadow-sm transition-all",
              isCollapsed ? "p-0 bg-transparent border-none shadow-none justify-center" : "p-3 gap-3"
            )}>
              <Avatar className={cn(
                "border-2 border-white shadow-sm ring-1 ring-slate-100",
                isCollapsed ? "h-10 w-10" : "h-10 w-10 md:h-12 md:w-12"
              )}>
                <AvatarFallback className={cn("text-white font-black uppercase", isSupport ? 'bg-secondary' : 'bg-primary', isCollapsed ? 'text-[10px]' : 'text-[10px] md:text-xs')}>
                  {userDisplayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[11px] md:text-xs font-black truncate text-slate-900 uppercase tracking-tighter">{userDisplayName}</span>
                  <Badge variant="outline" className="text-[7px] md:text-[8px] font-black uppercase px-1 md:px-2 py-0 h-4 border-slate-200 text-slate-400 w-fit">
                    {role}
                  </Badge>
                </div>
              )}
            </div>
          </SidebarMenuItem>
          
          <SidebarMenuItem className={isCollapsed ? "mt-2" : "mt-2 md:mt-4"}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="Idioma" className={cn(
                  "font-black text-[10px] uppercase tracking-widest text-slate-500 hover:bg-white",
                  isCollapsed ? "h-10 w-10 justify-center p-0" : "h-10 md:h-12"
                )}>
                  <Languages className="h-5 w-5" />
                  {!isCollapsed && <span className="font-black">{language === 'en' ? 'EN' : 'ES'}</span>}
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isCollapsed ? "right" : "start"} className="w-40 rounded-xl shadow-2xl border-slate-100 p-1 bg-white">
                <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold text-xs rounded-lg py-2 cursor-pointer">English</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')} className="font-bold text-xs rounded-lg py-2 cursor-pointer">Español</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton 
              tooltip="Salir" 
              onClick={handleLogout} 
              className={cn(
                "text-slate-400 hover:bg-destructive/5 hover:text-destructive font-black text-[10px] uppercase tracking-widest transition-colors",
                isCollapsed ? "h-10 w-10 justify-center p-0" : "h-10 md:h-12"
              )}
            >
              <LogOut className="h-5 w-5" />
              {!isCollapsed && <span className="font-black">Cerrar Sesión</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
