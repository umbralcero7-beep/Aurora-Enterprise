
"use client"

import * as React from "react"
import {
  Utensils,
  LayoutDashboard,
  ShoppingCart,
  FileText,
  Settings,
  LogOut,
  Languages,
  Clock,
  ClipboardList,
  User,
  Users,
  Wrench,
  UserCircle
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

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()
  const db = useFirestore()
  const { user } = useUser()
  const { t, language, setLanguage } = useLanguage()

  const userProfileRef = React.useMemo(() => {
    if (!db || !user) return null
    return doc(db, "users", user.uid)
  }, [db, user])

  const { data: profile } = useDoc(userProfileRef)
  const role = profile?.role || 'WAITER'

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut()
      router.push('/login')
    }
  }

  const canAccess = (roles: string[]) => roles.includes(role) || role === 'SUPPORT'

  const navigation = [
    {
      title: t.nav.dashboard,
      url: "/",
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: t.nav.pos,
      url: "/pos",
      icon: ShoppingCart,
      roles: ['ADMIN', 'WAITER', 'CASHIER', 'SUPPORT']
    },
    {
      title: t.nav.users,
      url: "/settings/users",
      icon: Users,
      roles: ['ADMIN', 'SUPPORT']
    },
    {
      title: t.nav.menu,
      url: "/inventory",
      icon: Utensils,
      roles: ['ADMIN', 'SUPPORT']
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
      icon: FileText,
      roles: ['ADMIN', 'CASHIER', 'SUPPORT']
    },
    {
      title: t.nav.reports,
      url: "/reports",
      icon: ClipboardList,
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

  React.useEffect(() => {
    const currentItem = navigation.find(n => n.url === pathname)
    if (currentItem && !canAccess(currentItem.roles)) {
      if (role === 'WAITER') router.push('/pos')
      else if (role === 'CASHIER') router.push('/pos')
      else router.push('/')
    }
  }, [pathname, role])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Utensils className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-primary group-data-[collapsible=icon]:hidden">
            AURORA POS
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
            {role ? `${t.nav.management} - ${role}` : t.nav.management}
          </SidebarGroupLabel>
          <SidebarMenu>
            {filteredNavigation.map((item) => (
              <SidebarMenuItem key={item.title}>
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
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
            {t.common.search}
          </SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                asChild 
                tooltip={t.nav.profile}
                isActive={pathname === '/settings/profile'}
              >
                <Link href="/settings/profile">
                  <UserCircle className="h-4 w-4" />
                  <span>{t.nav.profile}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:hidden">
              <Avatar className="h-8 w-8 border">
                <AvatarFallback className={`${role === 'SUPPORT' ? 'bg-orange-600' : 'bg-primary'} text-primary-foreground text-xs font-bold`}>
                  {role === 'SUPPORT' ? <Wrench className="h-4 w-4" /> : (profile?.username?.charAt(0).toUpperCase() || <User className="h-4 w-4" />)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold truncate">{profile?.displayName || profile?.username}</span>
                <span className={`text-[10px] uppercase font-black tracking-widest ${role === 'SUPPORT' ? 'text-orange-600' : 'text-muted-foreground'}`}>
                  {role}
                </span>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip={t.common.language}>
                  <Languages className="h-4 w-4" />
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
            <SidebarMenuButton tooltip={t.nav.logout} onClick={handleLogout}>
              <LogOut className="text-destructive h-4 w-4" />
              <span className="text-destructive font-bold">{t.nav.logout}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
