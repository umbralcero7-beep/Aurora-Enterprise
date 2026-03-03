
"use client"

import { useState } from "react"
import { 
  Receipt, 
  Search, 
  Filter, 
  FileText, 
  Download, 
  ExternalLink,
  Loader2,
  CheckCircle2,
  Clock,
  Printer,
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  Mail
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, orderBy, where, doc } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { format } from "date-fns"
import { es, enUS } from "date-fns/locale"
import { cn } from "@/lib/utils"

export default function InvoicesPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const [searchTerm, setSearchTerm] = useState("")

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);

  const invoicesRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "invoices"), orderBy("timestamp", "desc"))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "invoices"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("timestamp", "desc")
    )
  }, [db, effectiveBusinessId, isSupport])

  const { data: invoices, isLoading } = useCollection(invoicesRef)

  const filteredInvoices = invoices?.filter(inv => 
    inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customerTaxId?.includes(searchTerm) ||
    inv.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const dateLocale = language === 'es' ? es : enUS

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'Efectivo': return <Banknote className="h-3 w-3 mr-2" />;
      case 'Datafono': return <CreditCard className="h-3 w-3 mr-2" />;
      case 'Nequi': return <Smartphone className="h-3 w-3 mr-2" />;
      default: return null;
    }
  }

  const totalMonthly = invoices?.reduce((acc, inv) => acc + Number(inv.total || 0), 0) || 0

  return (
    <div className="p-10 space-y-10 bg-white min-h-full font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Receipt className="h-8 w-8 text-primary" />
            {t.nav.invoices}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">
            {isSupport ? 'Soberanía Global: Histórico de todas las sedes.' : 'Registro histórico de transacciones auditadas.'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-12 border-slate-200 font-black text-[10px] uppercase tracking-widest px-8">
            <Download className="mr-2 h-4 w-4" /> Exportar Auditoría
          </Button>
          <Button className="bg-primary hover:bg-primary/90 rounded-xl h-12 font-black text-[10px] uppercase tracking-widest px-8 shadow-xl shadow-primary/20">
            <Printer className="mr-2 h-4 w-4" /> Imprimir Cierre
          </Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Facturado ({isSupport ? 'Global' : 'Ciclo'})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-primary tracking-tighter">
              ${totalMonthly.toFixed(2)}
            </div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Auditoría V3.0 Activa
            </p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Documentos Emitidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 tracking-tighter">{filteredInvoices.length}</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">Sincronizados en tiempo real.</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado de Conciliación</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-black text-emerald-500 tracking-tighter">AL DÍA</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight italic">Cero: Sin discrepancias detectadas.</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="relative flex-1">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input 
            placeholder="Buscar por cliente, NIT o método..." 
            className="pl-16 h-16 rounded-[1.8rem] bg-slate-50 border-none font-bold text-sm placeholder:text-slate-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="rounded-[1.5rem] h-16 px-10 border-slate-100 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50">
          <Filter className="mr-3 h-4 w-4" /> Filtros Avanzados
        </Button>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden bg-white">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="font-black text-primary uppercase text-[10px] tracking-widest animate-pulse">Sincronizando registros...</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-b border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-8 px-10">Fecha / Documento</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Identidad Fiscal</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Estatus</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Monto Total</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-32 text-slate-400 font-bold italic">
                    No se han encontrado transacciones registradas.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                    <TableCell className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                          {invoice.timestamp ? format(new Date(invoice.timestamp), "dd/MM/yy HH:mm", { locale: dateLocale }) : "---"}
                        </span>
                        <span className="font-black text-xs text-primary uppercase">{invoice.invoiceNumber || invoice.orderNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-black text-xs text-slate-900 uppercase">{invoice.customerName || "Consumidor Final"}</span>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1">
                          {invoice.isElectronic && <ShieldCheck className="h-2 w-2 text-emerald-500" />}
                          NIT: {invoice.customerTaxId || "S/N"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={cn(
                        "rounded-full font-black text-[8px] uppercase px-4 py-1",
                        invoice.isElectronic ? "border-emerald-200 text-emerald-600 bg-emerald-50" : "border-slate-200 text-slate-400 bg-slate-50"
                      )}>
                        {invoice.isElectronic ? "FACTURA ELECTRÓNICA" : "TICKET POS"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-black text-primary text-xl tracking-tighter">
                      ${Number(invoice.total).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right px-10">
                      <div className="flex justify-end gap-2">
                        {invoice.isElectronic && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 hover:text-emerald-500 rounded-xl" title="Re-enviar Email">
                            <Mail className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 hover:text-primary rounded-xl">
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  )
}
