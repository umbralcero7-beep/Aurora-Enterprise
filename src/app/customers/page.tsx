
"use client"

import { useState } from "react"
import { 
  Users, 
  Search, 
  Plus, 
  Heart, 
  Star, 
  Clock, 
  Loader2,
  BrainCircuit,
  Zap,
  MoreVertical,
  Mail,
  Phone,
  UserPlus
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, addDoc } from "firebase/firestore"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"

export default function CustomersPage() {
  const { t } = useLanguage()
  const db = useFirestore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const customersRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "customers"), orderBy("name"))
  }, [db])

  const { data: customers, isLoading } = useCollection(customersRef)

  const handleRegister = async () => {
    if (!db || !newName.trim()) {
      toast({ variant: "destructive", title: "Campo Requerido", description: "Por favor ingresa el nombre del comensal." })
      return
    }
    
    setIsSaving(true)
    try {
      await addDoc(collection(db, "customers"), {
        name: newName.trim(),
        tier: "Regular",
        points: 0,
        lastVisit: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        venueId: "central",
        email: ""
      })
      
      toast({ title: "Invitado Registrado", description: `${newName} ha sido añadido al CRM.` })
      setIsRegisterOpen(false)
      setNewName("")
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "Error de Registro", description: "No se pudo conectar con el núcleo CRM." })
    } finally {
      setIsSaving(false)
    }
  }

  const filteredCustomers = customers?.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Heart className="h-8 w-8 text-primary" />
            {t.crm.title}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">{t.crm.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-11 border-primary text-primary font-black uppercase text-[10px] tracking-widest px-6">
            <Search className="mr-2 h-4 w-4" /> Buscar en Base de Datos
          </Button>
          
          <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 rounded-xl h-11 font-black shadow-lg shadow-primary/20 uppercase text-[10px] tracking-widest px-8">
                 <Plus className="mr-2 h-4 w-4" /> Registrar Nuevo Huésped
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter text-slate-900">
                  <UserPlus className="h-6 w-6 text-primary" />
                  Nuevo Invitado
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-slate-400 italic">
                  Ingresa el nombre para iniciar el rastreo de fidelidad.
                </DialogDescription>
              </DialogHeader>
              <div className="py-8 space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nombre del Comensal</Label>
                <Input 
                  placeholder="Ej: Juan Pérez" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-14 rounded-2xl bg-slate-50 border-none px-6 font-bold text-sm focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <DialogFooter>
                <Button 
                  className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20"
                  onClick={handleRegister}
                  disabled={isSaving}
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar Registro CRM"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {[
          { label: "Invitados Totales", value: customers?.length || 0, trend: "Sincronizado", icon: Users },
          { label: "VIPs Activos", value: customers?.filter(c => c.tier === "VIP").length || 0, trend: "Fidelidad Alta", icon: Star, color: "text-secondary" },
          { label: "LTV Promedio", value: "$ 0", trend: "ROI Máximo", icon: Zap, color: "text-emerald-500" },
        ].map((item, i) => (
          <Card key={i} className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</CardTitle>
                <item.icon className={cn("h-4 w-4", item.color || "text-primary")} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-900 tracking-tighter">{item.value}</div>
              <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">{item.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="relative mb-8">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Buscar por nombre o correo corporativo..."
              className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none text-sm font-bold placeholder:text-slate-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden bg-white">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
              <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
                <Users className="h-5 w-5 text-primary" />
                Base de Datos de Invitados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow className="border-b border-slate-100">
                    <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Nombre</TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest">Estatus CRM</TableHead>
                    <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Puntos</TableHead>
                    <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Última Visita</TableHead>
                    <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : filteredCustomers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24 text-slate-400 font-bold italic">No hay registros CRM aún.</TableCell></TableRow>
                  ) : (
                    filteredCustomers.map((c) => (
                      <TableRow key={c.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <TableCell className="px-10 py-6">
                          <div className="flex flex-col">
                            <span className="font-black text-slate-900 uppercase text-xs">{c.name}</span>
                            <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1">
                              <Mail className="h-2 w-2" /> {c.email || "S/N"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("font-black text-[9px] px-4 py-1 rounded-full uppercase tracking-widest", 
                            c.tier === "VIP" ? "bg-secondary" : c.tier === "Regular" ? "bg-primary" : "bg-slate-200 text-slate-500"
                          )}>
                            {c.tier || "NUEVO"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-black text-slate-900 text-lg tracking-tighter">{c.points || 0}</TableCell>
                        <TableCell className="text-right font-black text-[10px] text-slate-400 uppercase">
                          {c.lastVisit ? format(new Date(c.lastVisit), "dd/MM/yy") : "HOY"}
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-slate-200">
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-10">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-6 shadow-2xl relative overflow-hidden">
             <div className="flex items-center gap-3"><BrainCircuit className="h-7 w-7 text-primary" /><h4 className="text-[10px] font-black uppercase tracking-[0.3em]">IA Cero Fidelidad</h4></div>
             <p className="text-[11px] font-black italic text-slate-400 leading-relaxed uppercase tracking-tight">
               "El motor de fidelización está activo. Registra a tu primer invitado para comenzar a rastrear su LTV y preferencias tácticas."
             </p>
             <Button className="w-full bg-primary hover:bg-primary/90 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20">
               Ejecutar Campaña Cero
             </Button>
          </div>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-8 bg-slate-50/30">
            <CardHeader className="p-0 pb-8">
              <CardTitle className="text-lg font-black uppercase tracking-tighter flex items-center gap-3">
                <Star className="h-5 w-5 text-secondary" />
                {t.crm.topCustomers}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="py-10 text-center text-[10px] font-black uppercase text-slate-400 italic">
                {customers && customers.length > 0 ? "Analizando preferencias..." : "Esperando datos CRM..."}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
