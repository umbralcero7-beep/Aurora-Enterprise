"use client"

import { useState, useEffect, useMemo } from "react"
import { 
  BrainCircuit, 
  Search,
  ShoppingCart,
  Bell,
  Package,
  TrendingUp,
  Activity,
  Target,
  Receipt,
  LayoutDashboard,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ClipboardList,
  LayoutGrid,
  ChefHat,
  ChevronLeft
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
import { useRouter } from "next/navigation"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/context/language-context"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog"
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase"
import { doc, collection, query, where, orderBy, limit } from "firebase/firestore"

const salesData = [
  { name: "Lun", value: 0 },
  { name: "Mar", value: 0 },
  { name: "Mie", value: 0 },
  { name: "Jue", value: 0 },
  { name: "Vie", value: 0 },
  { name: "Sab", value: 0 },
  { name: "Dom", value: 0 },
]

export default function Dashboard() {
  const router = useRouter();
  const { t } = useLanguage();
  const db = useFirestore();
  const { user } = useUser();
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const role = profile?.role || 'WAITER';
  const businessId = profile?.businessId || (user?.email?.toLowerCase() === 'umbralcero7@gmail.com' ? 'matu' : null);

  // Notifications for Bell
  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !businessId) return null
    return query(
      collection(db, "notifications"),
      where("businessId", "==", businessId),
      where("status", "==", "unread"),
      orderBy("createdAt", "desc"),
      limit(5)
    )
  }, [db, businessId])

  const { data: notifications } = useCollection(notificationsQuery)

  const tutorialSteps = [
    {
      title: "Bienvenido a Aurora OS",
      description: "Cero ha detectado tu sede y rol. He calibrado tu interfaz para máxima velocidad operativa.",
      items: [
        { title: "Comandas V3.0", desc: "Formulario rápido de servicio a cocina.", icon: ShoppingCart },
        { title: "Deep ERP", desc: "Control de insumos y gastos de mantenimiento.", icon: Package },
        { title: "Audit BI", desc: "Reportes expertos y Master Audit Excel.", icon: TrendingUp },
        { title: "Cloud Sync", desc: "Sincronización multi-sede garantizada.", icon: RefreshCw }
      ]
    },
    {
      title: "Smart POS & Cocina",
      description: "Gestiona pedidos en tiempo real. Cada comanda se sincroniza con la pantalla de producción.",
      items: [
        { title: "Mesas Dinámicas", desc: "Asignación rápida de comensales.", icon: LayoutGrid },
        { title: "Monitor de Cocina", desc: "Tiempos de preparación bajo control.", icon: ChefHat }
      ]
    },
    {
      title: "Control de Suministros",
      description: "El Deep ERP te permite registrar compras, mermas y auditorías físicas con tu impresora térmica.",
      items: [
        { title: "Auto-Stock", desc: "Sugerencias de compra basadas en IA.", icon: BrainCircuit },
        { title: "Checklist Térmico", desc: "Auditoría de insumos sin usar papel carta.", icon: ClipboardList }
      ]
    }
  ];

  const handleNextStep = () => {
    if (tutorialStep < tutorialSteps.length - 1) {
      setTutorialStep(tutorialStep + 1);
    } else {
      setShowTutorial(false);
      setTutorialStep(0);
      const landingPages: Record<string, string> = {
        'WAITER': '/pos?tab=menu',
        'CASHIER': '/pos?tab=billing',
        'INVENTORY': '/inventory',
        'FINANCE': '/fiscal-control',
        'ADMIN': '/reports',
        'SUPPORT': '/reports'
      };
      router.push(landingPages[role] || '/pos');
    }
  };

  const handlePrevStep = () => {
    if (tutorialStep > 0) {
      setTutorialStep(tutorialStep - 1);
    }
  };

  if (!mounted) return null;

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body overflow-x-hidden">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="shrink-0">
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
            <LayoutDashboard className="h-6 w-6 md:h-7 md:w-7 text-primary" />
            Resumen Aurora
          </h1>
          <p className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">V3.0 • Sede Sincronizada</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Consulta el estado del ecosistema..." 
              className="pl-12 bg-slate-50 border-slate-100 h-12 md:h-14 rounded-xl md:rounded-[1.5rem] shadow-none font-medium focus:ring-primary/20 w-full" 
            />
          </div>
          <div className="flex gap-3 w-full sm:w-auto justify-end">
            <button 
              className="relative rounded-xl md:rounded-[1.5rem] bg-slate-50 h-12 w-12 md:h-14 md:w-14 border border-slate-100 shrink-0 flex items-center justify-center transition-all hover:bg-slate-100"
              onClick={() => router.push('/pos?tab=menu')}
            >
              <Bell className="h-5 w-5 md:h-6 md:w-6 text-slate-500" />
              {notifications && notifications.length > 0 && (
                <span className="absolute top-3 right-3 h-3 w-3 bg-destructive rounded-full border-2 border-white animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
        <div className="lg:col-span-8 space-y-6 md:space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8">
            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 bg-primary text-white overflow-hidden relative group transition-all hover:shadow-2xl">
              <CardHeader className="p-0 pb-2">
                <CardTitle className="text-[9px] md:text-[10px] font-black text-white/60 uppercase tracking-widest">Ventas del Mes</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-2xl md:text-4xl font-black tracking-tighter">$ 0</div>
                <p className="text-[8px] md:text-[9px] mt-3 font-bold uppercase tracking-widest opacity-80 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Auditando Sede
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 bg-white transition-all hover:shadow-2xl">
              <CardHeader className="p-0 pb-2">
                <CardTitle className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Gastos Auditados</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-2xl md:text-4xl font-black text-destructive tracking-tighter">$ 0</div>
                <p className="text-[8px] md:text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Receipt className="h-3 w-3 text-destructive" /> Compras y Reparaciones
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 bg-white transition-all hover:shadow-2xl">
              <CardHeader className="p-0 pb-2">
                <CardTitle className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Meta de ROI</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter">0%</div>
                <p className="text-[8px] md:text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Target className="h-3 w-3 text-emerald-500" /> Rendimiento Global
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-10 bg-white relative overflow-hidden">
            <CardHeader className="p-0 pb-8 md:pb-10 flex flex-row justify-between items-start">
              <div>
                <CardTitle className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tighter">Flujo de Caja Semanal</CardTitle>
                <p className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Sincronización Aurora V3.0</p>
              </div>
              <Badge variant="outline" className="rounded-full border-slate-100 text-[7px] md:text-[8px] font-black uppercase px-3 py-1 tracking-widest shrink-0">Multi-Sede Cloud</Badge>
            </CardHeader>
            <CardContent className="h-[250px] md:h-[350px] w-full p-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={6} 
                    dot={{ r: 6, fill: 'hsl(var(--primary))', strokeWidth: 3, stroke: 'white' }}
                    activeDot={{ r: 10, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
            {[
              { icon: ClipboardList, label: t.nav.pos, path: "/pos", bg: "bg-primary/5", color: "text-primary" },
              { icon: Package, label: t.nav.products, path: "/inventory", bg: "bg-secondary/5", color: "text-secondary" },
              { icon: Activity, label: t.nav.fiscalControl, path: "/fiscal-control", bg: "bg-slate-50", color: "text-slate-500" },
            ].map((item, i) => (
              <Card 
                key={i}
                className="group cursor-pointer shadow-xl hover:shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] hover:bg-slate-50 transition-all duration-500 p-6 md:p-8"
                onClick={() => router.push(item.path)}
              >
                <CardContent className="p-0 flex flex-col items-center gap-4 md:gap-6 text-center">
                  <div className={`${item.bg} h-16 w-16 md:h-20 md:w-20 rounded-2xl md:rounded-[1.8rem] flex items-center justify-center group-hover:bg-slate-900 transition-all duration-700`}>
                    <item.icon className={`h-8 w-8 md:h-10 md:w-10 ${item.color} group-hover:text-white transition-all`} />
                  </div>
                  <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-900">{item.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6 md:space-y-10">
          <div className="bg-slate-900 p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] shadow-2xl relative overflow-hidden group border border-white/5">
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <BrainCircuit className="h-6 w-6 md:h-8 md:w-8 text-primary" />
              <h3 className="text-white font-black uppercase text-[10px] md:text-[11px] tracking-[0.3em]">Cero Command Center</h3>
            </div>
            <div className="space-y-6 relative z-10">
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-bold italic">
                "Acceso verificado. He sincronizado tus módulos operativos según tu sede asignada."
              </p>
              <Button className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 font-black text-[9px] md:text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-95" onClick={() => { setTutorialStep(0); setShowTutorial(true); }}>
                <Sparkles className="mr-2 h-4 w-4" /> Iniciar Tutorial Guiado
              </Button>
            </div>
          </div>

          <Card className="shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-10 bg-white">
            <CardHeader className="pt-0 px-0 pb-6 md:pb-8 border-b border-slate-50 flex flex-row justify-between items-center">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Prioridades de Sede</CardTitle>
              <Package className="h-5 w-5 text-slate-200" />
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6 px-0 pt-6 md:pt-8">
              {[
                { task: "Auditoría de Insumos", priority: "Crítico" },
                { task: "Validación de Menú", priority: "Alta" },
                { task: "Sincronización Cloud", priority: "Media" }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group bg-slate-50/50 p-3 md:p-4 rounded-xl md:rounded-[1.2rem] hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <div className="flex items-center gap-3 md:gap-4">
                    <Checkbox id={`task-${i}`} className="h-5 w-5 md:h-6 md:w-6 rounded-md md:rounded-[0.8rem] border-slate-200 data-[state=checked]:bg-primary" />
                    <label htmlFor={`task-${i}`} className="text-[10px] md:text-xs font-bold text-slate-600 cursor-pointer uppercase tracking-tight line-clamp-1">{item.task}</label>
                  </div>
                  <Badge variant="ghost" className="text-[7px] md:text-[8px] font-black uppercase text-slate-400 shrink-0">{item.priority}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showTutorial} onOpenChange={setShowTutorial}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl rounded-[1.5rem] md:rounded-[2.5rem] p-0 overflow-hidden bg-white border-none shadow-2xl">
          <div className="bg-slate-900 p-8 md:p-12 text-white relative">
            <div className="absolute top-0 right-0 w-48 md:w-64 h-48 md:h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <DialogHeader className="relative z-10">
              <div className="flex items-center gap-4 mb-4 md:mb-6">
                <BrainCircuit className="h-8 w-8 md:h-10 md:w-10 text-primary" />
                <Badge className="bg-primary text-white font-black text-[9px] md:text-[10px] px-4 py-1 rounded-full uppercase tracking-widest">Paso {tutorialStep + 1} de {tutorialSteps.length}</Badge>
              </div>
              <DialogTitle className="text-xl md:text-3xl font-black uppercase tracking-tighter">{tutorialSteps[tutorialStep].title}</DialogTitle>
              <div className="text-slate-400 text-xs md:text-sm font-bold italic mt-2 md:mt-4 leading-relaxed">
                "{tutorialSteps[tutorialStep].description}"
              </div>
            </DialogHeader>
          </div>
          
          <div className="p-6 md:p-12 space-y-6 md:space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
              {tutorialSteps[tutorialStep].items.map((step, i) => (
                <div key={i} className="flex gap-4 p-3 md:p-4 rounded-xl md:rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                  <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0">
                    <step.icon className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-900">{step.title}</h4>
                    <p className="text-[10px] md:text-xs text-slate-400 font-bold leading-snug mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="p-6 md:p-12 pt-0 flex flex-col sm:flex-row gap-3 md:gap-4">
            <div className="flex gap-3 flex-1">
              {tutorialStep > 0 && (
                <Button variant="outline" onClick={handlePrevStep} className="h-12 md:h-14 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest px-6">
                  <ChevronLeft className="mr-2 h-4 w-4" /> Atrás
                </Button>
              )}
              <Button variant="ghost" onClick={() => setShowTutorial(false)} className="h-12 md:h-14 rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest">Omitir</Button>
            </div>
            <Button className="flex-1 h-12 md:h-14 bg-primary hover:bg-primary/90 text-white rounded-xl md:rounded-2xl font-black text-[9px] md:text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95" onClick={handleNextStep}>
              {tutorialStep < tutorialSteps.length - 1 ? "Siguiente" : "Comenzar Entrenamiento"} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
