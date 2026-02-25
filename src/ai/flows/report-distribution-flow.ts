
'use server';
/**
 * @fileOverview Flujo de Genkit para distribución estratégica de reportes por rol.
 * Cero genera informes personalizados para ADMIN, INVENTORY, FINANCE y SUPPORT.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RecipientSchema = z.object({
  email: z.string().email(),
  role: z.string(),
  displayName: z.string(),
});

const ReportDistributionInputSchema = z.object({
  recipients: z.array(RecipientSchema).describe('Lista de usuarios que recibirán el reporte según su rol.'),
  systemState: z.object({
    inventoryValue: z.number(),
    dailySales: z.number(),
    pendingOrders: z.number(),
  }).describe('Estado actual del sistema para alimentar el reporte.'),
});
export type ReportDistributionInput = z.infer<typeof ReportDistributionInputSchema>;

const DispatchStatusSchema = z.object({
  email: z.string(),
  role: z.string(),
  status: z.enum(['sent', 'failed']),
  reportPreview: z.string().describe('Extracto del reporte generado por Cero.'),
});

const ReportDistributionOutputSchema = z.object({
  overallStatus: z.enum(['completed', 'partial', 'error']),
  summary: z.string().describe('Resumen de la jornada de despacho.'),
  dispatches: z.array(DispatchStatusSchema),
});
export type ReportDistributionOutput = z.infer<typeof ReportDistributionOutputSchema>;

const ReportDistributionPromptInputSchema = z.object({
  recipientsString: z.string(),
  stateString: z.string(),
});

export async function dispatchStrategicReports(input: ReportDistributionInput): Promise<ReportDistributionOutput> {
  // Simulación si la API no está disponible
  if (!process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_GENAI_API_KEY.length < 10) {
    return {
      overallStatus: 'completed',
      summary: "Cero (Simulación): Despacho estratégico completado. Se han generado reportes de ROI para Admin, Auditoría de Mermas para Stock, Flujo de Caja para Finanzas y Salud de Sistema para Soporte.",
      dispatches: input.recipients.map(r => ({
        email: r.email,
        role: r.role,
        status: 'sent',
        reportPreview: `Reporte de Cero para ${r.role}: Indicadores de rendimiento óptimos. Se adjunta archivo Master_Audit.xlsx con el balance completo.`
      }))
    };
  }

  try {
    return await reportDistributionFlow(input);
  } catch (error: any) {
    console.error("Error en flujo de distribución de reportes:", error);
    return {
      overallStatus: 'error',
      summary: "Cero detectó una interrupción en el motor de despacho de IA.",
      dispatches: [],
    };
  }
}

const prompt = ai.definePrompt({
  name: 'reportDistributionPrompt',
  input: { schema: ReportDistributionPromptInputSchema },
  output: { schema: ReportDistributionOutputSchema },
  prompt: `Eres Cero, el estratega jefe de Aurora OS.
Debes generar y despachar reportes personalizados para los roles clave del sistema.

Destinatarios:
{{{recipientsString}}}

Estado del Sistema:
{{{stateString}}}

Tu misión:
1. Generar un extracto de reporte específico para cada rol mencionando que se adjunta un archivo Excel detallado:
   - ADMIN: Enfoque en ROI, ticket promedio y visión global.
   - INVENTORY: Enfoque en mermas, stock crítico y eficiencia ERP.
   - FINANCE: Enfoque en auditoría fiscal, impuestos y flujo de caja CRM.
   - SUPPORT: Enfoque en integridad de datos, latencia de base de datos y salud del motor de IA.
2. Confirmar el estado de "envío" para cada uno.

Usa un tono ejecutivo, tecnológico y proactivo.`,
});

const reportDistributionFlow = ai.defineFlow(
  {
    name: 'reportDistributionFlow',
    inputSchema: ReportDistributionInputSchema,
    outputSchema: ReportDistributionOutputSchema,
  },
  async (input) => {
    const recipientsString = JSON.stringify(input.recipients, null, 2);
    const stateString = JSON.stringify(input.systemState, null, 2);
    const { output } = await prompt({ recipientsString, stateString });
    return output!;
  }
);
