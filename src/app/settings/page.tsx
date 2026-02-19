
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Settings, 
  Store, 
  Calculator, 
  PackageSearch, 
  ShieldCheck,
  Save,
  Loader2,
  Users,
  UserCircle
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';

export default function SettingsPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const configRef = useMemo(() => doc(db, "config", "general"), [db]);
  const { data: config, loading } = useDoc(configRef);

  const [formData, setFormData] = useState({
    businessName: '',
    taxId: '',
    address: '',
    currency: 'USD',
    taxRate: 15,
    lowStockThreshold: 10,
    defaultInvoiceType: 'Fiscal'
  });

  // Sync internal state when data loads
  useMemo(() => {
    if (config) {
      setFormData({
        businessName: config.businessName || '',
        taxId: config.taxId || '',
        address: config.address || '',
        currency: config.currency || 'USD',
        taxRate: config.taxRate || 15,
        lowStockThreshold: config.lowStockThreshold || 10,
        defaultInvoiceType: config.defaultInvoiceType || 'Fiscal'
      });
    }
  }, [config]);

  const handleSave = async () => {
    if (!db) return;
    setSaving(true);
    try {
      await setDoc(configRef, formData, { merge: true });
      toast({
        title: "Configuración Guardada",
        description: "Los ajustes del sistema se han actualizado correctamente.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: "No se pudieron guardar los cambios en la base de datos.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="font-bold text-primary animate-pulse">Cargando Ajustes...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Settings className="h-8 w-8" />
            Configuración Global
          </h1>
          <p className="text-muted-foreground">Administra los parámetros base del restaurante y del sistema Aurora.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-primary/90 font-bold px-8 shadow-lg">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Guardar Todo
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <Card className="bg-muted/30 border-none shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm uppercase tracking-wider opacity-60">Acceso Rápido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <Button variant="ghost" className="w-full justify-start gap-2 h-11" asChild>
                <Link href="/settings/users">
                  <Users className="h-4 w-4 text-primary" />
                  Gestión de Personal
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-2 h-11" asChild>
                <Link href="/settings/profile">
                  <UserCircle className="h-4 w-4 text-primary" />
                  Mi Perfil Personal
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-xl">
            <h4 className="text-xs font-black text-secondary uppercase mb-2">Estado del Sistema</h4>
            <div className="flex items-center gap-2 text-xs font-bold text-secondary">
              <ShieldCheck className="h-4 w-4" /> 
              Cifrado y Protegido por Firebase
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="business" className="w-full space-y-6">
            <TabsList className="bg-muted p-1 rounded-lg w-full grid grid-cols-3 h-12">
              <TabsTrigger value="business" className="data-[state=active]:bg-white">
                <Store className="mr-2 h-4 w-4" /> Negocio
              </TabsTrigger>
              <TabsTrigger value="billing" className="data-[state=active]:bg-white">
                <Calculator className="mr-2 h-4 w-4" /> Impuestos
              </TabsTrigger>
              <TabsTrigger value="inventory" className="data-[state=active]:bg-white">
                <PackageSearch className="mr-2 h-4 w-4" /> Inventario
              </TabsTrigger>
            </TabsList>

            <TabsContent value="business">
              <Card>
                <CardHeader>
                  <CardTitle>Datos del Establecimiento</CardTitle>
                  <CardDescription>Información legal que aparecerá en tus facturas y reportes.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nombre del Restaurante</Label>
                      <Input 
                        value={formData.businessName} 
                        onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                        placeholder="Ej: Aurora Bistro"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>RUC / NIT / Cédula Fiscal</Label>
                      <Input 
                        value={formData.taxId} 
                        onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                        placeholder="0000000-0-00"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Dirección Física</Label>
                    <Input 
                      value={formData.address} 
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="Calle Principal, Ciudad, País"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="billing">
              <Card>
                <CardHeader>
                  <CardTitle>Configuración de Cobros</CardTitle>
                  <CardDescription>Define cómo se calculan los impuestos en el POS.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Tasa de Impuesto (%)</Label>
                      <Input 
                        type="number"
                        value={formData.taxRate} 
                        onChange={(e) => setFormData({...formData, taxRate: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Moneda del Sistema</Label>
                      <Input 
                        value={formData.currency} 
                        onChange={(e) => setFormData({...formData, currency: e.target.value})}
                        placeholder="USD, EUR, MXN"
                      />
                    </div>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg border border-dashed flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Tipo de Factura por Defecto</p>
                      <p className="text-xs text-muted-foreground">El POS seleccionará esto automáticamente al abrir el carrito.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant={formData.defaultInvoiceType === 'Fiscal' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFormData({...formData, defaultInvoiceType: 'Fiscal'})}
                      >
                        Fiscal
                      </Button>
                      <Button 
                        variant={formData.defaultInvoiceType === 'Electronic' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFormData({...formData, defaultInvoiceType: 'Electronic'})}
                      >
                        Electrónica
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inventory">
              <Card>
                <CardHeader>
                  <CardTitle>Parámetros de Stock</CardTitle>
                  <CardDescription>Configura las alertas inteligentes de la IA Aurora.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <Label>Umbral Crítico de Alerta</Label>
                        <p className="text-xs text-muted-foreground italic">Se activarán alertas visuales cuando un producto tenga menos de este valor.</p>
                      </div>
                      <Input 
                        type="number"
                        className="w-24 text-right font-bold"
                        value={formData.lowStockThreshold} 
                        onChange={(e) => setFormData({...formData, lowStockThreshold: Number(e.target.value)})}
                      />
                    </div>
                    <hr />
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-800 text-xs">
                      <strong>Nota de IA:</strong> Estos valores son utilizados por el <i>Analista Aurora</i> para priorizar las sugerencias de compra y predicción de demanda.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
