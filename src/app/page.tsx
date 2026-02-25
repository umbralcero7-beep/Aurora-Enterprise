
"use client"

import { 
  BrainCircuit, 
  Search,
  ShoppingCart,
  Utensils,
  Bell,
  MoreVertical,
  Package
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { 
  Line, 
  LineChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
} from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { useRouter } from "next/navigation"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"

const salesData = [
  { name: "Lun", value: 30 },
  { name: "Mar", value: 45 },
  { name: "Mie", value: 35 },
  { name: "Jue", value: 60 },
  { name: "Vie", value: 55 },
  { name: "Sab", value: 80 },
  { name: "Dom", value: 75 },
]

export default function Dashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const isSuperUser = user?.email?.toLowerCase() === 'umbralcero7@gmail.com';
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const roleDisplay = profile?.role === 'SUPPORT' || isSuperUser ? 'Soporte' : (profile?.role || 'Personal');

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto">
      {/* Upper Navigation Bar */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-michroma">{roleDisplay}</h1>
        <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Bucovr..." 
              className="pl-10 bg-slate-50 border border-slate-100 h-12 rounded-2xl shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" 
            />
          </div>
          <Button variant="ghost" size="icon" className="rounded-2xl bg-slate-50 h-12 w-12 border border-slate-100">
            <Bell className="h-5 w-5 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="shadow-sm border-slate-100 rounded-[2rem] p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-tight">Valor de actives</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-slate-900 tracking-tighter">$1,200,000</div>
              </CardContent>
            </Card>
            <Card className="shadow-sm border-slate-100 rounded-[2rem] p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 uppercase tracking-tight">ROI de la iA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-slate-900 tracking-tighter">162 %</div>
              </CardContent>
            </Card>
          </div>

          {/* ROI Analysis Chart */}
          <Card className="shadow-sm border-slate-100 rounded-[2rem] p-8">
            <CardHeader className="p-0 pb-8">
              <CardTitle className="text-lg font-bold text-slate-900 flex items-center justify-between">
                Analicia de ROI
                <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-200">En vivo</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] w-full p-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4} 
                    dot={false}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick Access Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card 
              className="group cursor-pointer shadow-sm border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all p-4"
              onClick={() => router.push('/pos')}
            >
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-900 uppercase">Punto de Servicio (PBS)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-100 h-14 w-14 rounded-2xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <ShoppingCart className="h-7 w-7 text-slate-400 group-hover:text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card 
              className="group cursor-pointer shadow-sm border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all p-4"
              onClick={() => router.push('/inventory')}
            >
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold text-slate-900 uppercase">Inaumos ERP</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-100 h-14 w-14 rounded-2xl flex items-center justify-center group-hover:bg-secondary/10 transition-colors">
                  <Package className="h-7 w-7 text-slate-400 group-hover:text-secondary" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Tareas Checklist */}
          <Card className="shadow-sm border-slate-100 rounded-[2rem] p-6">
            <CardHeader className="pt-0">
              <CardTitle className="text-lg font-bold text-slate-900">Tarces</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                "Lubrar a ciienta",
                "De gourəəno-",
                "Euntor servicio",
                "Eunta sertvirəë",
                "b9 o-lo-zə oi-d-9019"
              ].map((task, i) => (
                <div key={i} className="flex items-center space-x-4 group">
                  <Checkbox id={`task-${i}`} className="h-5 w-5 rounded-lg border-slate-200" />
                  <label 
                    htmlFor={`task-${i}`} 
                    className="text-sm font-medium text-slate-600 cursor-pointer group-hover:text-slate-900 transition-colors"
                  >
                    {task}
                  </label>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Flujo de Cocina List */}
          <Card className="shadow-sm border-slate-100 rounded-[2rem] p-6">
            <CardHeader className="pt-0 flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold text-slate-900">Flujo de Cociná</CardTitle>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[350px]">
                <div className="space-y-8 px-6 pb-6">
                  {[
                    { time: "12:16 PM", status: "Feddo", desc: "Faedio PMa" },
                    { time: "19:10 PM", status: "Feddo", desc: "Faedio PMa" },
                    { time: "12:08 PM", status: "Faddo", desc: "Faedio PMa" },
                  ].map((order, i) => (
                    <div key={i} className="flex flex-col space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{order.time}</span>
                        <span className="text-xs text-slate-400 font-medium">{order.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">{order.desc}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Strategic Insight Badge */}
          <div className="bg-primary/5 p-8 rounded-[2rem] border border-primary/10 flex items-start gap-5">
            <BrainCircuit className="h-7 w-7 text-primary shrink-0 mt-1" />
            <div className="space-y-2">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Insight IA Cero</p>
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                La rotación de clientes VIP ha aumentado un 12%. Sugiero ajustar el stock de bebidas premium.
              </p>
            </div>
          </div>

        </div>
      </div>

      <div className="pt-16 pb-8 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
          AURORA OS • UN PRODUCTO DE UMBRAL CERO
        </p>
      </div>
    </div>
  )
}
