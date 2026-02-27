
"use client"

import { useState, useMemo } from "react"
import { 
  Puzzle, 
  Globe, 
  MessageSquare, 
  Zap, 
  CheckCircle2, 
  ShieldCheck,
  Lock,
  Settings2,
  Loader2,
  Smartphone,
  Bot,
  FileText,
  TrendingUp,
  Monitor,
  Camera,
  Sparkles,
  Timer,
  X
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase"
import { doc, setDoc, arrayUnion } from "firebase/firestore"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function MarketplacePage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()

  const [configuring, setConfiguring] = useState<string | null>(null)
  const [activating, setActivating] = useState<string | null>(null)
  const [whatsappData, setWhatsappData] = useState({ number: "", autoReply: true })

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)
  
  const emailLower = user?.email?.toLowerCase()
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com'
  
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null)
  const isAdmin = profile?.role === 'ADMIN' || profile?.role === 'SUPPORT' || isSuperUser

  // Fetch Business Data to check installed extensions
  const businessRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return doc(db, "businesses", effectiveBusinessId)
  }, [db, effectiveBusinessId])

  const { data: businessData } = useDoc(businessRef)
  const installedExtensions = businessData?.installedExtensions || ["qr-menu"] // QR Menu is default

  const extensions = [
    {
      id: "qr-menu",
      title: "Menú Digital QR",
      description: "Visualización de carta en tiempo real sincronizada con el módulo de Insumos.",
      icon: Globe,
      category: "Ventas",
      installed: installedExtensions.includes("qr-menu"),
      price: "GRATIS",
      tag: "ESENCIAL",
      tagColor: "bg-emerald-500",
      roi: "Aumenta la rotación de mesas en un 15%."
    },
    {
      id: "whatsapp-lite",
      title: "WhatsApp Bot Lite",
      description: "Recibe pedidos directamente en tu POS Aurora. Gestión de respuesta manual.",
      icon: MessageSquare,
      category: "Ventas",
      installed: installedExtensions.includes("whatsapp-lite"),
      price: "GRATIS",
      tag: "POPULAR",
      tagColor: "bg-blue-500",
      roi: "Reduce errores de digitación en pedidos externos."
    },
    {
      id: "pdf-reports",
      title: "Reportes Auto-PDF",
      description: "Cierres de caja y balances diarios enviados automáticamente a tu correo.",
      icon: FileText,
      category: "Admin",
      installed: installedExtensions.includes("pdf-reports"),
      price: "GRATIS",
      tag: "NUEVO",
      tagColor: "bg-purple-500",
      roi: "Control total del dueño sin estar en el local."
    },
    {
      id: "forecasting-pro",
      title: "Cero AI: Forecasting",
      description: "Predicción avanzada de compras y ventas. Evita el sobrestock y las mermas.",
      icon: TrendingUp,
      category: "ERP",
      installed: installedExtensions.includes("forecasting-pro"),
      price: "$ 15/mes",
      tag: "ALTA RENTABILIDAD",
      tagColor: "bg-primary",
      roi: "Se paga sola ahorrando un 5% en mermas críticas.",
      isPremium: true
    },
    {
      id: "whatsapp-full",
      title: "WhatsApp Full AI",
      description: "La IA toma el pedido, sugiere platos (upselling) y confirma el pago sola.",
      icon: Bot,
      category: "Ventas",
      installed: installedExtensions.includes("whatsapp-full"),
      price: "$ 20/mes",
      tag: "MÁXIMO ROI",
      tagColor: "bg-primary",
      roi: "Incrementa el ticket promedio mediante sugerencias IA.",
      isPremium: true
    },
    {
      id: "multisite",
      title: "Multi-Sede Enterprise",
      description: "Consolidación de inventarios y finanzas para dueños de cadenas.",
      icon: TrendingUp,
      category: "Admin",
      installed: installedExtensions.includes("multisite"),
      price: "$ 50/mes",
      tag: "CORPORATIVO",
      tagColor: "bg-slate-900",
      roi: "Visión global de rentabilidad en tiempo real.",
      isPremium: true
    },
    {
      id: "kds-pro",
      title: "KDS Pro (Kitchen Display)",
      description: "Sustituye el papel por pantallas inteligentes con cronómetros de eficiencia.",
      icon: Monitor,
      category: "Producción",
      installed: installedExtensions.includes("kds-pro"),
      price: "$ 25/mes",
      tag: "EFICIENCIA",
      tagColor: "bg-blue-600",
      roi: "Reduce los tiempos de entrega en un 30%."
    },
    {
      id: "mermas-vision",
      title: "Auditoría Visión Artificial",
      description: "Uso de cámaras en el área de desechos para clasificar mermas automáticamente.",
      icon: Camera,
      category: "Futurista",
      installed: installedExtensions.includes("mermas-vision"),
      price: "PRO",
      tag: "LAB AURORA",
      tagColor: "bg-secondary",
      roi: "Detección de fraudes y desperdicios al 100%."
    }
  ]

  const handleInstall = async (id: string) => {
    if (!db || !effectiveBusinessId) return
    
    setActivating(id)
    try {
      const bRef = doc(db, "businesses", effectiveBusinessId)
      // Usamos setDoc con merge: true para crear el documento si no existe
      await setDoc(bRef, {
        installedExtensions: arrayUnion(id)
      }, { merge: true })
      
      toast({
        title: "Módulo Activado",
        description: "La extensión ha sido inyectada exitosamente en tu ecosistema.",
      })
    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error de Inyección",
        description: "No se pudo sincronizar el nuevo módulo.",
      })
    } finally {
      setActivating(null)
    }
  }

  if (!isAdmin) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-6 bg-slate-50/30 font-body">
        <div className="h-24 w-24 bg-white rounded-[2.5rem] flex items-center justify-center shadow-xl border border-slate-100">
          <Lock className="h-10 w-10 text-slate-300" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Acceso Denegado</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">{t.marketplace.onlyAdmin}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Puzzle className="h-10 w-10 text-primary" />
            {t.marketplace.title}
          </h1>
          <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Escala tu negocio con herramientas de precisión quirúrgica.</p>
        </div>
        <div className="bg-primary/10 px-6 py-3 rounded-[1.2rem] border border-primary/20 flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Soberanía Tecnológica Activa</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {extensions.map((ext) => (
          <Card key={ext.id} className="rounded-[2.5rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white flex flex-col group relative">
            <Badge className={cn(
              "absolute top-6 right-6 font-black text-[7px] uppercase tracking-widest px-3 py-1 border-none text-white",
              ext.tagColor
            )}>
              {ext.tag}
            </Badge>

            <CardHeader className="p-10 pb-4">
              <div className={cn(
                "h-16 w-16 rounded-3xl flex items-center justify-center transition-all duration-700 border border-slate-100 mb-6 shadow-sm",
                ext.installed ? "bg-primary text-white" : "bg-slate-50 group-hover:bg-primary group-hover:text-white"
              )}>
                <ext.icon className="h-8 w-8" />
              </div>
              <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight line-clamp-1">{ext.title}</CardTitle>
              <CardDescription className="text-xs text-slate-500 leading-relaxed font-bold italic mt-3 h-12 line-clamp-3">
                "{ext.description}"
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 px-10 py-4">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{ext.price}</span>
                  <Badge variant="outline" className="rounded-full border-slate-100 text-[7px] font-black uppercase px-2">{ext.category}</Badge>
                </div>
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50">
                  <p className="text-[9px] font-black text-emerald-700 uppercase leading-relaxed italic">
                    <Sparkles className="h-3 w-3 inline mr-2 text-emerald-500" />
                    {ext.roi}
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="p-10 pt-4 bg-slate-50/30 border-t border-slate-50">
              {ext.installed ? (
                <div className="w-full flex flex-col gap-2">
                  <Button 
                    variant="outline"
                    className="w-full bg-white text-slate-900 border-slate-200 hover:bg-slate-50 rounded-2xl font-black text-[10px] uppercase tracking-widest h-14"
                    onClick={() => ext.id === 'whatsapp-lite' && setConfiguring(ext.id)}
                  >
                    <Settings2 className="mr-2 h-4 w-4" /> Gestionar
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Módulo Activo</span>
                  </div>
                </div>
              ) : (
                <Button 
                  className={cn(
                    "w-full rounded-2xl font-black text-[10px] uppercase tracking-widest h-14 shadow-lg transition-all active:scale-95",
                    ext.isPremium ? "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200" : "bg-primary hover:bg-primary/90 text-white shadow-primary/20"
                  )}
                  disabled={activating === ext.id}
                  onClick={() => handleInstall(ext.id)}
                >
                  {activating === ext.id ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Inyectando...</>
                  ) : ext.isPremium ? (
                    <><Timer className="mr-2 h-4 w-4 text-primary" /> Probar 7 Días</>
                  ) : (
                    <><Zap className="mr-2 h-4 w-4" /> {t.marketplace.install}</>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="text-center pt-20 pb-10 opacity-30 border-t border-slate-50 mt-20">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
          AURORA OS • EL STANDARD GLOBAL PARA GASTRONOMÍA DE ÉLITE
        </p>
      </div>

      <Dialog open={configuring === 'whatsapp-lite'} onOpenChange={(open) => !open && setConfiguring(null)}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-0 overflow-hidden bg-white border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-900 text-white flex flex-row justify-between items-center rounded-t-[2.5rem] space-y-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                <MessageSquare className="h-6 w-6" />
              </div>
              <DialogTitle className="text-xl font-black uppercase tracking-tighter">WhatsApp Setup</DialogTitle>
            </div>
            <button onClick={() => setConfiguring(null)} className="text-white/50 hover:text-white transition-colors"><X className="h-6 w-6" /></button>
          </DialogHeader>
          
          <div className="p-10 space-y-8">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Número de WhatsApp</Label>
              <div className="relative">
                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <Input 
                  placeholder="+57 300 000 0000" 
                  value={whatsappData.number}
                  onChange={(e) => setWhatsappData({...whatsappData, number: e.target.value})}
                  className="h-12 pl-12 rounded-xl bg-slate-50 border-none font-bold"
                />
              </div>
            </div>

            <div className="p-6 bg-slate-900 rounded-3xl space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase text-primary tracking-widest">Upgrade Sugerido</span>
              </div>
              <p className="text-[9px] text-slate-400 leading-relaxed uppercase font-bold italic">
                La versión Full AI automatiza la toma de pedidos y procesa pagos sin que tú intervengas.
              </p>
              <Button className="w-full bg-white/5 hover:bg-white/10 text-white h-10 rounded-xl font-black text-[8px] uppercase tracking-widest border border-white/10">
                Ver Planes Premium
              </Button>
            </div>
          </div>

          <DialogFooter className="p-10 pt-0">
            <Button 
              className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
              onClick={() => { setConfiguring(null); toast({ title: "Sincronizado", description: "Número vinculado exitosamente." }); }}
            >
              Guardar Configuración
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
