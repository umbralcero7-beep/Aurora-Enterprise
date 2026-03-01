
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
import { doc, collection, query, where, limit } from "firebase/firestore"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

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
  const businessId = profile?.businessId || (user?.email?.toLowerCase() === 'umbralcero7@gmail.com' ? 'matu' : null);

  // Fetch real data for stats
  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !businessId) return null
    return query(collection(db, "invoices"), where("businessId", "==", businessId))
  }, [db, businessId])

  const expensesQuery = useMemoFirebase(() => {
    if (!db || !businessId) return null
    return query(collection(db, "expenses"), where("businessId", "==", businessId))
  }, [db, businessId])

  const { data: invoices } = useCollection(invoicesQuery)
  const { data: expenses } = useCollection(expensesQuery)

  const totalSales = useMemo(() => invoices?.reduce((acc, inv) => acc + (Number(inv.total) || 0), 0) || 0, [invoices])
  const totalExpenses = useMemo(() => expenses?.reduce((acc, exp) => acc + (Number(exp.amount) || 0), 0) || 0, [expenses])

  // Notifications for Bell
  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !businessId) return null
    return query(
      collection(db, "notifications"),
      where("businessId", "==", businessId),
      where("status", "==", "unread"),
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
    }
  };

  const handlePrevStep = () => {
    if (tutorialStep > 0) {
      setTutorialStep(tutorialStep - 1);
    }
  };

  if (!mounted) return null;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 bg-white min-h-full max-w-[1600px] mx-auto font-body overflow-x-hidden">
      {/* Dashboard Header - More Compact */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="shrink-0">
          <h1 className="text-lg md:text-xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            Resumen Aurora
          </h1>
          <p className="text-[8px] md:text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-0.5 italic">V3.0 • Sede Sincronizada</p>
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input 
              placeholder="Consulta el ecosistema..." 
              className="pl-10 bg-slate-50 border-slate-100 h-10 md:h-12 rounded-xl shadow-none font-medium focus:ring-primary/20 w-full text-xs" 
            />
          </div>
          <button 
            className="relative rounded-xl bg-slate-50 h-10 w-10 md:h-12 md:w-12 border border-slate-100 shrink-0 flex items-center justify-center transition-all hover:bg-slate-100"
            onClick={() => router.push('/comandas')}
          >
            <Bell className="h-4 w-4 md:h-5 md:w-5 text-slate-500" />
            {notifications && notifications.length > 0 && (
              <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 bg-destructive rounded-full border-2 border-white animate-pulse" />
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-4 md:space-y-6">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="shadow-lg border-slate-100 rounded-2xl p-4 bg-primary text-white relative overflow-hidden transition-all hover:shadow-xl">
              <CardHeader className="p-0 pb-1">
                <CardTitle className="text-[8px] md:text-[9px] font-black text-white/60 uppercase tracking-widest">Ventas Totales</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-black tracking-tighter">{formatCurrencyDetailed(totalSales)}</div>
                <p className="text-[7px] md:text-[8px] mt-2 font-bold uppercase tracking-widest opacity-80 flex items-center gap-1">
                  <TrendingUp className="h-2.5 w-2.5" /> Auditado por Cero
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-slate-100 rounded-2xl p-4 bg-white transition-all hover:shadow-xl">
              <CardHeader className="p-0 pb-1">
                <CardTitle className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Gastos Registrados</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-black text-destructive tracking-tighter">-{formatCurrencyDetailed(totalExpenses)}</div>
                <p className="text-[7px] md:text-[8px] text-muted-foreground mt-2 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Receipt className="h-2.5 w-2.5 text-destructive" /> Compras y Reparaciones
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-slate-100 rounded-2xl p-4 bg-white transition-all hover:shadow-xl">
              <CardHeader className="p-0 pb-1">
                <CardTitle className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Balance Neto</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className={cn("text-xl md:text-2xl font-black tracking-tighter", totalSales - totalExpenses >= 0 ? "text-emerald-600" : "text-destructive")}>
                  {formatCurrencyDetailed(totalSales - totalExpenses)}
                </div>
                <p className="text-[7px] md:text-[8px] text-muted-foreground mt-2 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Target className="h-2.5 w-2.5 text-emerald-500" /> Rendimiento Global
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Activity Placeholder - Height Optimized */}
          <Card className="shadow-xl border-slate-100 rounded-3xl p-6 bg-white overflow-hidden">
            <CardHeader className="p-0 pb-6 flex flex-row justify-between items-start">
              <div>
                <CardTitle className="text-sm md:text-base font-black text-slate-900 uppercase tracking-tighter">Actividad Reciente</CardTitle>
                <p className="text-[8px] md:text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-0.5">Sincronización Aurora V3.0</p>
              </div>
              <Badge variant="outline" className="rounded-full border-slate-100 text-[7px] font-black uppercase px-2 py-0.5 tracking-widest">Multi-Sede Cloud</Badge>
            </CardHeader>
            <CardContent className="h-[180px] md:h-[240px] w-full p-0 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl bg-slate-50/50">
               <Activity className="h-8 w-8 text-slate-200 mb-3" />
               <p className="text-[9px] font-black uppercase text-slate-300">Esperando datos de la jornada</p>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-4 md:space-y-6">
          {/* Cero AI Insight */}
          <div className="bg-slate-900 p-6 rounded-3xl shadow-xl relative overflow-hidden border border-white/5">
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <BrainCircuit className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              <h3 className="text-white font-black uppercase text-[9px] md:text-[10px] tracking-[0.2em]">Cero Insight</h3>
            </div>
            <div className="space-y-4 relative z-10">
              <p className="text-[11px] md:text-xs text-slate-300 leading-relaxed font-bold italic">
                "Acceso verificado. He sincronizado tus módulos operativos según tu sede asignada."
              </p>
              <Button className="w-full h-10 rounded-xl bg-primary hover:bg-primary/90 font-black text-[8px] md:text-[9px] uppercase tracking-widest shadow-lg transition-all active:scale-95" onClick={() => { setTutorialStep(0); setShowTutorial(true); }}>
                <Sparkles className="mr-2 h-3.5 w-3.5" /> Ver Tutorial
              </Button>
            </div>
          </div>

          {/* Priorities List - Compact */}
          <Card className="shadow-xl border-slate-100 rounded-3xl p-6 bg-white">
            <CardHeader className="pt-0 px-0 pb-4 border-b border-slate-50 flex flex-row justify-between items-center">
              <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-tighter">Tareas de Sede</CardTitle>
              <Package className="h-4 w-4 text-slate-200" />
            </CardHeader>
            <CardContent className="space-y-3 px-0 pt-4">
              {[
                { task: "Auditoría de Insumos", priority: "Crítico" },
                { task: "Validación de Menú", priority: "Alta" },
                { task: "Sincronización Cloud", priority: "Media" }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Checkbox id={`task-${i}`} className="h-4 w-4 rounded-md border-slate-200" />
                    <label htmlFor={`task-${i}`} className="text-[10px] font-bold text-slate-600 cursor-pointer uppercase tracking-tight line-clamp-1">{item.task}</label>
                  </div>
                  <Badge variant="ghost" className="text-[7px] font-black uppercase text-slate-400 shrink-0">{item.priority}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showTutorial} onOpenChange={setShowTutorial}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl rounded-3xl p-0 overflow-hidden bg-white border-none shadow-2xl">
          <div className="bg-slate-900 p-6 md:p-10 text-white relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <DialogHeader className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <BrainCircuit className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                <Badge className="bg-primary text-white font-black text-[8px] md:text-[9px] px-3 py-0.5 rounded-full uppercase tracking-widest">Paso {tutorialStep + 1} de {tutorialSteps.length}</Badge>
              </div>
              <DialogTitle className="text-lg md:text-2xl font-black uppercase tracking-tighter">{tutorialSteps[tutorialStep].title}</DialogTitle>
              <div className="text-slate-400 text-[11px] md:text-xs font-bold italic mt-2 leading-relaxed">
                "{tutorialSteps[tutorialStep].description}"
              </div>
            </DialogHeader>
          </div>
          
          <div className="p-6 md:p-10 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tutorialSteps[tutorialStep].items.map((step, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                  <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0">
                    <step.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-900">{step.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold leading-snug mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="p-6 md:p-10 pt-0 flex flex-col sm:flex-row gap-3">
            <div className="flex gap-2 flex-1">
              {tutorialStep > 0 && (
                <Button variant="outline" onClick={handlePrevStep} className="h-10 md:h-12 rounded-xl font-black text-[9px] uppercase tracking-widest px-4">
                  <ChevronLeft className="mr-1.5 h-3.5 w-3.5" /> Atrás
                </Button>
              )}
              <Button variant="ghost" onClick={() => setShowTutorial(false)} className="h-10 md:h-12 rounded-xl font-black text-[9px] uppercase tracking-widest">Omitir</Button>
            </div>
            <Button className="flex-1 h-10 md:h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg shadow-primary/20 transition-all active:scale-95" onClick={handleNextStep}>
              {tutorialStep < tutorialSteps.length - 1 ? "Siguiente" : "Finalizar"} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
