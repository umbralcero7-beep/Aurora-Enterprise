
"use client"

import * as React from "react"
import {
  Utensils,
  LayoutDashboard,
  ShoppingCart,
  Settings,
  LogOut,
  Languages,
  Clock,
  Users,
  Wrench,
  UserCircle,
  Receipt,
  FileText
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
  SidebarGroupLabel,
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
  const { t, language, setLanguage } = useLanguage()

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
      title: t.nav.dashboard,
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
      url: "/settings/users",
      icon: Users,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: t.nav.products,
      url: "/inventory",
      icon: Utensils,
      roles: ['ADMIN', 'SUPPORT', 'INVENTORY']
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
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-24 flex items-center px-6 border-b bg-primary relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/5 rounded-full blur-xl -translate-y-1/2 translate-x-1/2" />
        <Logo />
      </SidebarHeader>
      <SidebarContent className="bg-white">
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden font-black text-[10px] uppercase tracking-widest text-primary/40 mb-2">
            {role ? `${t.nav.management} • ${role}` : t.nav.management}
          </SidebarGroupLabel>
          <SidebarMenu>
            {filteredNavigation.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  tooltip={item.title}
                  isActive={pathname === item.url}
                  className="data-[active=true]:bg-primary/5 data-[active=true]:text-primary font-bold h-11"
                >
                  <Link href={item.url}>
                    <item.icon className={pathname === item.url ? "text-primary" : "text-muted-foreground"} />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden font-black text-[10px] uppercase tracking-widest text-primary/40 mb-2">
            Cuenta de Google
          </SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                asChild 
                tooltip={t.nav.profile}
                isActive={pathname === '/settings/profile'}
                className="data-[active=true]:bg-primary/5 data-[active=true]:text-primary font-bold h-11"
              >
                <Link href="/settings/profile">
                  <UserCircle className={pathname === '/settings/profile' ? "text-primary" : "text-muted-foreground"} />
                  <span>{t.nav.profile}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4 space-y-2 bg-slate-50">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:hidden">
              <Avatar className="h-9 w-9 border-2 border-white shadow-sm ring-1 ring-primary/10">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className={`${role === 'SUPPORT' ? 'bg-orange-600' : 'bg-primary'} text-primary-foreground text-xs font-black`}>
                  {role === 'SUPPORT' ? <Wrench className="h-4 w-4" /> : (user?.displayName?.charAt(0).toUpperCase() || profile?.displayName?.charAt(0).toUpperCase() || 'U')}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-black truncate text-primary">{user?.displayName || profile?.displayName}</span>
                <span className={`text-[10px] uppercase font-black tracking-widest ${role === 'SUPPORT' ? 'text-orange-600' : 'text-muted-foreground opacity-70'}`}>
                  {role}
                </span>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip={t.common.language} className="font-bold">
                  <Languages className="h-4 w-4 text-muted-foreground" />
                  <span>{language === 'en' ? 'English' : 'Español'}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 rounded-xl shadow-xl">
                <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold">
                  {t.common.english}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('es')} className="font-bold">
                  {t.common.spanish}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={t.nav.logout} onClick={handleLogout} className="text-destructive hover:bg-destructive/5 hover:text-destructive">
              <LogOut className="h-4 w-4" />
              <span className="font-black uppercase text-xs tracking-widest">{t.nav.logout}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
