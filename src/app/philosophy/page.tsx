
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
      title: "IA Cero Híbrida",
      description: "No es solo un chatbot; es un analista que conecta el costo de tu cebolla (ERP) con el plato favorito de tu mejor cliente (CRM)."
    },
    {
      icon: FileSpreadsheet,
      title: "Interoperabilidad Excel",
      description: "Entendemos que el negocio habla Excel. Importa y exporta masivamente con validación automática por IA."
    },
    {
      icon: Scale,
      title: "Ingeniería de Menú",
      description: "Ajuste dinámico de precios y platos basado en márgenes de contribución reales y popularidad."
    },
    {
      icon: ShieldCheck,
      title: "Seguridad Umbral",
      description: "Sistema cerrado de personal autorizado. Cada centavo y cada gramo de insumo queda auditado."
    },
    {
      icon: TrendingUp,
      title: "Maximización de LTV",
      description: "Estrategias automáticas para que el cliente que vino hoy, regrese tres veces más este mes."
    },
    {
      icon: Zap,
      title: "Serverless Speed",
      description: "Infraestructura en la nube de Firebase para una respuesta instantánea en salón y cocina."
    }
  ]

  return (
    <div className="p-8 space-y-12 max-w-6xl mx-auto">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-black uppercase tracking-widest mb-4">
          <Rocket className="h-3 w-3" /> Propulsado por Umbral Cero
        </div>
        <h1 className="text-5xl font-black tracking-tighter text-primary uppercase">{t.philosophy.title}</h1>
        <p className="text-xl text-muted-foreground font-medium italic max-w-2xl mx-auto">{t.philosophy.subtitle}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Card key={i} className="border-none shadow-xl bg-white hover:-translate-y-1 transition-all duration-300">
            <CardHeader>
              <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-4 border border-primary/10">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg font-black uppercase tracking-tight text-primary">{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium italic">
                "{f.description}"
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-2xl bg-primary text-primary-foreground overflow-hidden relative rounded-3xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <CardHeader className="p-10 relative z-10">
          <CardTitle className="text-3xl font-black uppercase tracking-tighter">La Diferencia Híbrida</CardTitle>
          <CardDescription className="text-primary-foreground/70 font-bold text-lg">
            Un ERP tradicional te dice cuánto dinero perdiste. Aurora te dice cómo ganarlo de nuevo.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-10 pt-0 relative z-10 grid md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="font-black uppercase tracking-widest text-xs opacity-50">Enfoque ERP (Eficiencia)</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Control de mermas asistido por visión de IA.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Compras inteligentes basadas en predicción de demanda.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Auditoría de lotes con trazabilidad total.</span>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h3 className="font-black uppercase tracking-widest text-xs opacity-50">Enfoque CRM (Lealtad)</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Reconocimiento de hábitos y preferencias de consumo.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Programas de lealtad sin fricción integrados en el POS.</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-bold">Marketing directo basado en el Lifetime Value (LTV).</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center pb-12">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground">
          AURORA OS v2.5 — UN PRODUCTO DE UMBRAL CERO
        </p>
      </div>
    </div>
  )
}
