
"use client"

import { useState, useMemo } from "react"
import { 
  Clock, 
  Search, 
  UtensilsCrossed, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ChefHat,
  ArrowRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCollection, useFirestore } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { formatDistanceToNow } from "date-fns"
import { es, enUS } from "date-fns/locale"

export default function OrdersPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const ordersRef = useMemo(() => {
    if (!db) return null
    return query(collection(db, "orders"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: orders, loading } = useCollection(ordersRef)

  const filteredOrders = orders?.filter(order => 
    order.tableNumber?.toString().includes(searchTerm) ||
    order.status?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const dateLocale = language === 'es' ? es : enUS

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "Open": return <Badge className="bg-blue-100 text-blue-700">ABIERTA</Badge>
      case "Pending": return <Badge className="bg-orange-100 text-orange-700">PREPARANDO</Badge>
      case "Closed": return <Badge className="bg-emerald-100 text-emerald-700">CERRADA</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Clock className="h-8 w-8" />
            {t.nav.orders}
          </h1>
          <p className="text-muted-foreground">Monitoreo de comandas y estado de mesas en tiempo real.</p>
        </div>
        <div className="bg-secondary/10 px-4 py-2 rounded-lg border border-secondary/20 flex items-center gap-2">
          <ChefHat className="h-5 w-5 text-secondary" />
          <span className="text-sm font-bold text-secondary">Cocina Conectada</span>
        </div>
      </div>

      <div className="flex gap-4 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por mesa o estado..." 
            className="pl-10 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-bold text-primary animate-pulse">Sincronizando Comandas...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredOrders.length === 0 ? (
            <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl bg-muted/20">
              <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground font-medium">No hay pedidos activos en este momento.</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <CardHeader className="bg-muted/30 pb-3 border-b">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">Mesa #{order.tableNumber}</CardTitle>
                    {getStatusBadge(order.status)}
                  </div>
                  <CardDescription className="flex items-center gap-1 mt-1 text-[10px] uppercase font-bold tracking-wider">
                    <Clock className="h-3 w-3" />
                    Hace {order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { locale: dateLocale }) : "---"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <ScrollArea className="h-32">
                    <ul className="space-y-2">
                      {order.items?.map((item: any, idx: number) => (
                        <li key={idx} className="flex justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <Badge variant="outline" className="h-5 w-5 p-0 flex items-center justify-center font-bold">
                              {item.quantity}
                            </Badge>
                            {item.name}
                          </span>
                          <span className="text-muted-foreground font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                </CardContent>
                <CardFooter className="border-t bg-muted/10 p-4">
                  <div className="w-full flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Total a Pagar</span>
                      <span className="text-lg font-black text-primary">${order.total?.toFixed(2)}</span>
                    </div>
                    <Button size="sm" className="bg-secondary hover:bg-secondary/90 shadow-sm">
                      Gestionar <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
