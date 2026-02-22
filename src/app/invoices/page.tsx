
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
  Printer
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"
import { format } from "date-fns"
import { es, enUS } from "date-fns/locale"

export default function InvoicesPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const invoicesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "invoices"), orderBy("timestamp", "desc"))
  }, [db])

  const { data: invoices, loading } = useCollection(invoicesRef)

  const filteredInvoices = invoices?.filter(inv => 
    inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoiceType?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const dateLocale = language === 'es' ? es : enUS

  const getInvoiceTypeBadge = (type: string) => {
    if (type === "Electronic") {
      return <Badge className="bg-emerald-100 text-emerald-700 border-none">ELECTRÓNICA</Badge>
    }
    return <Badge variant="outline" className="border-primary text-primary">FISCAL</Badge>
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Receipt className="h-8 w-8" />
            {t.nav.invoices}
          </h1>
          <p className="text-muted-foreground">Registro histórico de documentos fiscales y electrónicos emitidos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Exportar Reporte</Button>
          <Button className="bg-primary hover:bg-primary/90"><Printer className="mr-2 h-4 w-4" /> Imprimir Cierre</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-card border-l-4 border-l-primary shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Total Facturado (Mes)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              $0
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Sincronizado con DGI
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-l-4 border-l-secondary shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Documentos Emitidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">{filteredInvoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <FileText className="h-3 w-3" /> Promedio diario: 0.0
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-l-4 border-l-orange-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Pendientes de Firma</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">0</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Tiempo de respuesta: ---
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por cliente, pedido o tipo..." 
            className="pl-10 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filtros Avanzados</Button>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Recuperando registros contables...</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[180px]">Fecha y Hora</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>ID Pedido</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground italic">
                    No se han encontrado facturas registradas.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs font-medium">
                      {invoice.timestamp ? format(new Date(invoice.timestamp), "PPp", { locale: dateLocale }) : "---"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{invoice.customerName || "Consumidor Final"}</span>
                        <span className="text-[10px] text-muted-foreground uppercase">{invoice.customerTaxId || "S/N"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">#{invoice.orderId?.slice(-6).toUpperCase()}</TableCell>
                    <TableCell>{getInvoiceTypeBadge(invoice.invoiceType)}</TableCell>
                    <TableCell className="text-right font-black text-primary">
                      ${Number(invoice.total).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
