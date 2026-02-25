
"use client"

import { useState } from "react"
import { 
  Puzzle, 
  Globe, 
  MessageSquare, 
  Truck, 
  CreditCard, 
  Zap, 
  CheckCircle2, 
  ArrowUpRight,
  ShieldCheck,
  Lock,
  Settings2,
  Loader2,
  Smartphone,
  Check,
  Send,
  Bot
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
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase"
import { doc, collection, addDoc, query, where, limit } from "firebase/firestore"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"

export default function MarketplacePage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()

  const [configuring, setConfiguring] = useState<string | null>(null)
  const [activating, setActivating] = useState<string | null>(null)
  const [whatsappData, setWhatsappData] = useState({ number: "", autoReply: true })
  const [isSimulating, setIsSimulating] = useState(false)

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const menuRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "menu"), where("available", "==", true), limit(3))
  }, [db])

  const { data: profile } = useDoc(userProfileRef)
  const { data: menuPreview } = useCollection(menuRef)
  
  const emailLower = user?.email?.toLowerCase()
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com'
  const isAdmin = profile?.role === 'ADMIN' || profile?.role === 'SUPPORT' || isSuperUser

  const [extensions, setExtensions] = useState([
    {
      id: "whatsapp",
      title: "WhatsApp Bot Order",
      description: "Permite que tus clientes pidan directamente vía WhatsApp. Sincronización automática con el POS.",
      icon: MessageSquare,
      category: "Ventas",
      installed: false,
      price: "FREE"
    },
    {
      id: "qr-menu",
      title: "Menú Digital QR",
      description: "Genera códigos QR dinámicos para tus mesas con fotos en alta resolución y multi-idioma.",
      icon: Globe,
      category: "Ventas",
      installed: false,
      price: "$ 15/mes"
    },
    {
      id: "delivery-sync",
      title: "Delivery Hub Sync",
      description: "Conecta Rappi, UberEats e iFood directamente con tu cocina. Sin re-digitación.",
      icon: Truck,
      category: "Logística",
      installed: false,
      price: "$ 25/mes"
    },
    {
      id: "pago-biometrico",
      title: "Pagos Biométricos",
      description: "Habilita pagos con huella o reconocimiento facial para clientes VIP recurrentes.",
      icon: CreditCard,
      category: "Finanzas",
      installed: false,
      price: "PRO"
    }
  ])

  const handleInstall = async (id: string) => {
    setActivating(id)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setExtensions(prev => prev.map(ext => ext.id === id ? { ...ext, installed: true } : ext))
    setActivating(null)
    toast({
      title: "Extensión Activada",
      description: "El módulo ha sido inyectado en el ecosistema Aurora.",
    })
    if (id === 'whatsapp') setConfiguring(id)
  }

  const simulateWhatsappOrder = async () => {
    if (!db || !menuPreview || menuPreview.length === 0) {
      toast({ variant: "destructive", title: "Configura tu Menú", description: "Cero necesita platos cargados para simular una orden." })
      return
    }
    
    setIsSimulating(true)
    try {
      const demoItems = menuPreview.map(item => ({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: 1
      }))
      const total = demoItems.reduce((acc, i) => acc + (i.price * i.quantity), 0)

      await addDoc(collection(db, "deliveries"), {
        customerName: "Simulacro WhatsApp",
        phone: "+57 300 000 0000",
        address: "Calle de Prueba #123 (Simulación Bot)",
        items: demoItems,
        total: total,
        status: "Pendiente",
        source: "whatsapp",
        venueId: "central",
        createdAt: new Date().toISOString(),
        notes: "Pedido automático generado por Cero AI Bot."
      })

      toast({
        title: "Orden Inyectada",
        description: "El bot de WhatsApp ha enviado un nuevo pedido a Domicilios.",
      })
    } catch (error) {
      console.error(error)
    } finally {
      setIsSimulating(false)
    }
  }

  const saveWhatsappConfig = async () => {
    setActivating('whatsapp-save')
    await new Promise(resolve => setTimeout(resolve, 1000))
    setConfiguring(null)
    setActivating(null)
    toast({
      title: "Sincronización Exitosa",
      description: "El bot de WhatsApp está ahora bajo el control de Cero.",
    })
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
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Puzzle className="h-8 w-8 text-primary" />
            {t.marketplace.title}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{t.marketplace.subtitle}</p>
        </div>
        <div className="bg-primary/10 px-6 py-3 rounded-[1.2rem] border border-primary/20 flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Autoridad Verificada</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {extensions.map((ext) => (
          <Card key={ext.id} className="rounded-[2rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white flex flex-col group">
            <CardHeader className="p-8 pb-4">
              <div className="flex justify-between items-start mb-6">
                <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-700 border border-slate-100">
                  <ext.icon className="h-7 w-7" />
                </div>
                <Badge variant="outline" className="rounded-full border-slate-200 text-slate-400 font-black uppercase text-[8px] px-3 py-0.5 tracking-widest">
                  {ext.category}
                </Badge>
              </div>
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tight">{ext.title}</CardTitle>
              <CardDescription className="text-xs text-slate-500 leading-relaxed font-bold italic mt-2">
                "{ext.description}"
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 px-8 py-4">
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">{ext.price}</span>
              </div>
            </CardContent>
            <CardFooter className="p-8 pt-4 bg-slate-50/30 border-t border-slate-50 gap-3">
              {ext.installed ? (
                <Button 
                  variant="outline"
                  className="w-full bg-white text-slate-900 border-slate-200 hover:bg-slate-50 rounded-xl font-black text-[10px] uppercase tracking-widest h-12"
                  onClick={() => setConfiguring(ext.id)}
                >
                  <Settings2 className="mr-2 h-4 w-4" /> Configurar
                </Button>
              ) : (
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl font-black text-[10px] uppercase tracking-widest h-12 shadow-lg shadow-primary/20"
                  disabled={activating === ext.id}
                  onClick={() => handleInstall(ext.id)}
                >
                  {activating === ext.id ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Vinculando...</>
                  ) : (
                    <><Zap className="mr-2 h-4 w-4" /> {t.marketplace.install}</>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="p-10 bg-slate-900 rounded-[2.5rem] text-white space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <h3 className="text-xl font-black uppercase tracking-tighter mb-4">¿Eres Desarrollador?</h3>
          <p className="text-sm text-slate-400 leading-relaxed max-w-2xl font-bold italic">
            "Aurora V3.0 es una plataforma abierta. Puedes crear tus propias extensiones y distribuirlas en nuestro ecosistema global bajo la auditoría de Cero."
          </p>
          <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest p-0 mt-6 h-auto">
            Consultar SDK Aurora <ArrowUpRight className="ml-2 h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* WhatsApp Configuration Dialog */}
      <Dialog open={configuring === 'whatsapp'} onOpenChange={(open) => !open && setConfiguring(null)}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter text-slate-900">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                <MessageSquare className="h-6 w-6" />
              </div>
              WhatsApp Bot Setup
            </DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-400 italic">
              Vincula tu número corporativo para recibir comandas vía IA.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-8 py-8">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Número de WhatsApp (Internacional)</Label>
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

            <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="space-y-1">
                <p className="text-xs font-black uppercase text-slate-900">IA Auto-Pilot</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Cero gestiona el chat.</p>
              </div>
              <Switch 
                checked={whatsappData.autoReply} 
                onCheckedChange={(v) => setWhatsappData({...whatsappData, autoReply: v})} 
              />
            </div>

            <div className="p-6 bg-slate-900 rounded-3xl space-y-4">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                <span className="text-[9px] font-black uppercase text-primary tracking-widest">Simulador de Pruebas</span>
              </div>
              <p className="text-[9px] text-slate-400 leading-relaxed uppercase font-bold italic">
                ¿Quieres ver cómo entra un pedido del Bot? Pulsa el botón para inyectar una orden de prueba basada en tu carta.
              </p>
              <Button 
                onClick={simulateWhatsappOrder} 
                disabled={isSimulating}
                className="w-full bg-white/5 hover:bg-white/10 text-white h-10 rounded-xl font-black text-[8px] uppercase tracking-widest border border-white/10"
              >
                {isSimulating ? <Loader2 className="animate-spin h-3 w-3 mr-2" /> : <Send className="h-3 w-3 mr-2 text-primary" />}
                Simular Pedido Entrante
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button 
              className="w-full bg-primary hover:bg-primary/90 h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
              disabled={activating === 'whatsapp-save'}
              onClick={saveWhatsappConfig}
            >
              {activating === 'whatsapp-save' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
              Guardar y Vincular
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
