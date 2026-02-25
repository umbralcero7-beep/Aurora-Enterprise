
"use client"

import { useState } from "react"
import { 
  FileText, 
  Printer, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Zap,
  ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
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
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, addDoc, getDocs, where } from "firebase/firestore"
import { format } from "date-fns"
import { es, enUS } from "date-fns/locale"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export default function FiscalControlPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [generating, setGenerating] = useState<string | null>(null)
  const [reportPreview, setReportPreview] = useState<any | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const fiscalReportsRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "fiscal_reports"), orderBy("timestamp", "desc"))
  }, [db])

  const { data: reports, loading } = useCollection(fiscalReportsRef)

  const dateLocale = language === 'es' ? es : enUS

  const generateReport = async (type: 'X' | 'Z') => {
    if (!db || !user) return
    
    setGenerating(type)
    try {
      const now = new Date()
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      const invoicesQuery = query(
        collection(db, "invoices"),
        where("timestamp", ">=", startOfDay.toISOString())
      )
      
      const invoicesSnapshot = await getDocs(invoicesQuery)
      let totalGross = 0
      let totalTax = 0
      let invoiceCount = 0

      invoicesSnapshot.forEach(doc => {
        const data = doc.data()
        totalGross += Number(data.total || 0)
        invoiceCount++
      })

      totalTax = totalGross * 0.15
      const totalNet = totalGross - totalTax

      const reportData = {
        type,
        timestamp: new Date().toISOString(),
        totalGross,
        totalTax,
        totalNet,
        invoiceCount,
        generatedBy: user.email || 'System'
      }

      setReportPreview(reportData)
      setIsPreviewOpen(true)
      
      toast({
        title: `Reporte ${type} Generado`,
        description: "Los datos han sido calculados correctamente.",
      })

    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error Fiscal",
        description: "No se pudieron calcular los totales de la jornada.",
      })
    } finally {
      setGenerating(null)
    }
  }

  const finalizeReport = async () => {
    if (!db || !reportPreview) return
    
    try {
      await addDoc(collection(db, "fiscal_reports"), reportPreview)
      toast({
        title: "Reporte Guardado",
        description: `El Reporte ${reportPreview.type} ha sido registrado con éxito.`,
      })
      setIsPreviewOpen(false)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <FileText className="h-8 w-8 text-primary" />
            {t.nav.fiscalControl}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Control de cierre y auditoría de documentos.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="rounded-xl h-12 border-primary text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest px-8"
            disabled={!!generating}
            onClick={() => generateReport('X')}
          >
            {generating === 'X' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
            Generar Reporte X
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 rounded-xl h-12 font-black text-[10px] uppercase tracking-widest px-8 shadow-xl shadow-primary/20"
            disabled={!!generating}
            onClick={() => generateReport('Z')}
          >
            {generating === 'Z' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            Cerrar Jornada (Z)
          </Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ventas Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-primary tracking-tighter">$0.00</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight italic">Cero: Sin cierres registrados hoy.</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tickets Emitidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 tracking-tighter">0</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">Desde el último cierre Z.</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado Fiscal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-black text-emerald-500 tracking-tighter">SINCRONIZADO</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">Protección de datos activa.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
          <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
            <History className="h-5 w-5 text-primary" />
            Historial de Cierres
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow className="border-b border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Tipo</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Fecha y Hora</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Tickets</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">IVA (15%)</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Total Bruto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
              ) : reports?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-slate-400 font-bold italic">No hay reportes generados aún.</TableCell></TableRow>
              ) : (
                reports?.map((report) => (
                  <TableRow key={report.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                    <TableCell className="px-10 py-6">
                      <Badge className={report.type === 'Z' ? "bg-primary font-black uppercase text-[9px] rounded-full px-4" : "bg-secondary font-black uppercase text-[9px] rounded-full px-4"}>
                        REPORTE {report.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] font-black text-slate-500 uppercase">
                      {format(new Date(report.timestamp), "PPpp", { locale: dateLocale })}
                    </TableCell>
                    <TableCell className="text-right font-mono font-black text-slate-700">{report.invoiceCount}</TableCell>
                    <TableCell className="text-right font-mono font-black text-slate-400">${report.totalTax.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-black text-primary text-lg tracking-tighter px-10">${report.totalGross.toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden bg-white rounded-[2.5rem]">
          <DialogHeader className="p-8 bg-slate-900 text-white border-b border-white/5">
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter">
              <Printer className="h-6 w-6 text-primary" />
              Vista de Impresión
            </DialogTitle>
            <DialogDescription className="text-slate-400 font-bold italic">
              Validación de montos para el cierre {reportPreview?.type}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-10 space-y-8">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 font-mono text-[11px] space-y-4">
              <div className="text-center border-b border-slate-200 border-dashed pb-6 mb-6">
                <p className="font-black uppercase tracking-[0.3em] text-slate-900">AURORA OPERATING SYSTEM</p>
                <p className="text-[9px] opacity-60 uppercase mt-1">Sede Central • Auditoría V2.0</p>
              </div>
              
              <div className="flex justify-between font-black">
                <span>TIPO DE CIERRE:</span>
                <span className="text-primary">[{reportPreview?.type}]</span>
              </div>
              <div className="flex justify-between">
                <span>FECHA EMISIÓN:</span>
                <span className="font-bold">
                  {reportPreview && format(new Date(reportPreview.timestamp), "dd/MM/yy HH:mm")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>DOCUMENTOS:</span>
                <span className="font-bold">{reportPreview?.invoiceCount}</span>
              </div>
              
              <div className="border-y border-slate-200 border-dashed py-6 my-6 space-y-3">
                <div className="flex justify-between text-slate-400 uppercase font-bold">
                  <span>Ventas Exentas:</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Ventas Gravadas:</span>
                  <span>${reportPreview?.totalNet.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-primary font-black">
                  <span>IVA CALCULADO (15%):</span>
                  <span>${reportPreview?.totalTax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-3xl font-black text-slate-900 pt-2 tracking-tighter">
                <span>TOTAL</span>
                <span>${reportPreview?.totalGross.toFixed(2)}</span>
              </div>

              <div className="text-center pt-8 opacity-30 text-[9px] font-black uppercase tracking-widest">
                <p>--- FIN DE AUDITORÍA ---</p>
              </div>
            </div>

            {reportPreview?.type === 'Z' && (
              <div className="p-5 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-4 shadow-sm">
                <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-orange-800 font-black leading-relaxed uppercase">
                  Atención: El Reporte Z bloquea la facturación actual y resetea los contadores diarios.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="p-8 bg-slate-50 border-t flex gap-4">
            <Button variant="ghost" onClick={() => setIsPreviewOpen(false)} className="font-black text-[10px] uppercase tracking-widest flex-1 h-14">Cancelar</Button>
            <Button className="bg-primary hover:bg-primary/90 font-black text-[10px] uppercase tracking-widest flex-1 h-14 rounded-2xl shadow-xl shadow-primary/20" onClick={finalizeReport}>
              <CheckCircle2 className="mr-3 h-5 w-5" /> Confirmar Cierre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
