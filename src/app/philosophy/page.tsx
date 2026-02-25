
"use client"

import { 
  CheckCircle2, 
  Zap, 
  BrainCircuit, 
  Users, 
  ShieldCheck, 
  Rocket,
  Scale,
  TrendingUp,
  FileSpreadsheet,
  Cpu
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

export default function PhilosophyPage() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Cpu,
      title: "IA Cero Estratégica",
      description: "Un analista senior que conecta el costo de tus insumos (ERP) con los hábitos de tus mejores clientes (CRM)."
    },
    {
      icon: FileSpreadsheet,
      title: "Interoperabilidad Excel",
      description: "Importación y exportación masiva con validación automática por IA para asegurar la integridad de los datos."
    },
    {
      icon: Scale,
      title: "Ingeniería de Menú",
      description: "Ajuste dinámico de precios basado en márgenes de contribución reales y popularidad detectada por Cero."
    },
    {
      icon: ShieldCheck,
      title: "Seguridad Umbral",
      description: "Sistema de personal autorizado mediante white-list. Cada centavo y cada gramo de insumo queda auditado."
    },
    {
      icon: TrendingUp,
      title: "Maximización de LTV",
      description: "Estrategias automáticas para que el cliente aumente su frecuencia de visita basándose en sus preferencias."
    },
    {
      icon: Zap,
      title: "Velocidad Aurora",
      description: "Infraestructura serverless de alto rendimiento para una respuesta instantánea en todos los nodos operativos."
    }
  ]

  return (
    <div className="p-10 space-y-12 max-w-6xl mx-auto bg-white min-h-full font-body">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-primary text-xs font-black uppercase tracking-widest mb-4">
          <Rocket className="h-3 w-3" /> Propulsado por Umbral Cero
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">La Visión Aurora</h1>
        <p className="text-lg text-muted-foreground font-medium italic max-w-2xl mx-auto">Tecnología de precisión para la gestión gastronómica de alto rendimiento.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Card key={i} className="border-slate-100 shadow-xl bg-white hover:-translate-y-1 transition-all duration-300 rounded-[2rem] p-4">
            <CardHeader>
              <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-4 border border-primary/10">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg font-black uppercase tracking-tight text-slate-900">{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 leading-relaxed font-bold italic">
                "{f.description}"
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-2xl bg-slate-900 text-white overflow-hidden relative rounded-[2.5rem]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <CardHeader className="p-10 relative z-10">
          <CardTitle className="text-3xl font-black uppercase tracking-tighter">La Ventaja Estratégica</CardTitle>
          <CardDescription className="text-slate-400 font-bold text-lg">
            Un ERP tradicional reporta pérdidas. Aurora te muestra cómo ganar de nuevo.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-10 pt-0 relative z-10 grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="font-black uppercase tracking-widest text-[10px] text-primary">Gestión de Eficiencia (ERP)</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-bold text-sm text-slate-300">Control de mermas asistido por inteligencia de datos.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-bold text-sm text-slate-300">Compras inteligentes basadas en predicción de demanda real.</span>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h3 className="font-black uppercase tracking-widest text-[10px] text-secondary">Gestión de Lealtad (CRM)</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-bold text-sm text-slate-300">Reconocimiento de hábitos y preferencias de consumo.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-bold text-sm text-slate-300">Marketing directo basado en el Lifetime Value (LTV).</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center pb-12 opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
          AURORA OS — UN PRODUCTO DE UMBRAL CERO
        </p>
      </div>
    </div>
  )
}
