"use client"

import { useState } from "react"
import { 
  Clock, 
  Search, 
  UtensilsCrossed, 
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { formatDistanceToNow } from "date-fns"
import { es, enUS } from "date-fns/locale"

export default function OrdersPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const ordersRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "orders"), orderBy("createdAt", "desc"))
  }, [db])

  const { data: orders, loading } = useCollection(ordersRef)

  const filteredOrders = orders?.filter(order => 
    order.tableNumber?.toString().includes(searchTerm) ||
    order.status?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const dateLocale = language === 'es' ? es : enUS

  return (
    <div className="p-10 space-y-10 bg-white min-h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter text-slate-900 uppercase">Flujo de Cocina</h1>
          <p className="text-xs text-muted-foreground font-bold italic">Monitoreo de Comandas en Tiempo Real</p>
        </div>
        <div className="bg-primary/10 px-6 py-3 rounded-[1.2rem] border border-primary/20 flex items-center gap-3">
          <ChefHat className="h-5 w-5 text-primary" />
          <span className="text-xs font-black text-primary uppercase tracking-widest">Sincronización Activa</span>
        </div>
      </div>

      <div className="flex gap-4 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Filtrar por mesa o estado..." 
            className="pl-12 h-14 rounded-[1.5rem] bg-slate-50 border-none shadow-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-black text-primary uppercase text-[10px] tracking-widest animate-pulse">Consultando el motor de cocina...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredOrders.length === 0 ? (
            <div className="col-span-full py-40 text-center border-4 border-dashed rounded-[2.5rem] bg-slate-50/50">
              <UtensilsCrossed className="h-16 w-16 mx-auto mb-6 opacity-10 text-slate-400" />
              <p className="text-slate-300 font-black uppercase text-xs tracking-widest">No hay comandas en curso</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="rounded-[2rem] border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col hover:shadow-2xl transition-all duration-500 overflow-hidden">
                <CardHeader className="bg-slate-50/50 pb-6 pt-8 px-8 border-b border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Mesa #{order.tableNumber}</CardTitle>
                    <Badge className="bg-primary/10 text-primary border-none rounded-full font-black text-[9px] uppercase px-3 py-1">{order.status}</Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-slate-400">
                    <Clock className="h-3 w-3" />
                    Hace {order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { locale: dateLocale }) : "---"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 pt-8 px-8">
                  <ScrollArea className="h-40">
                    <ul className="space-y-4">
                      {order.items?.map((item: any, idx: number) => (
                        <li key={idx} className="flex justify-between items-center">
                          <span className="flex items-center gap-3">
                            <span className="h-6 w-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-600">
                              {item.quantity}
                            </span>
                            <span className="text-sm font-bold text-slate-700 uppercase tracking-tight">{item.name}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                </CardContent>
                <CardFooter className="border-t border-slate-50 bg-slate-50/20 p-8">
                  <div className="w-full flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase text-slate-400 font-black tracking-widest mb-1">Total Comanda</span>
                      <span className="text-xl font-black text-primary tracking-tighter">${order.total?.toFixed(2)}</span>
                    </div>
                    <Button size="sm" className="rounded-xl h-10 px-6 bg-slate-900 hover:bg-slate-800 font-black text-[10px] uppercase tracking-widest shadow-lg">
                      Detalle <ArrowRight className="ml-2 h-3 w-3" />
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