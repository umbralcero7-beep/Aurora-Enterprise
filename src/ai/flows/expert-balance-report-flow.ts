'use server';
/**
 * @fileOverview Flujo de Genkit para generación de balances expertos comparativos.
 * Cero actúa como un consultor con 10+ años de experiencia en gestión gastronómica.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SalesSnapshotSchema = z.object({
  scenario: z.enum(['Busy', 'Normal']),
  totalSales: z.number(),
  orderCount: z.number(),
  topCategory: z.string(),
  efficiencyScore: z.number().describe('Porcentaje de eficiencia operativa 0-100'),
});

const ExpertBalanceInputSchema = z.object({
  recipientEmail: z.string().email(),
  recipientRole: z.string(),
});
export type ExpertBalanceInput = z.infer<typeof ExpertBalanceInputSchema>;

const ExpertBalanceOutputSchema = z.object({
  reportTitle: z.string(),
  expertCommentary: z.string().describe('Análisis profundo de Cero con tono de consultor senior.'),
  busyDayMetrics: z.object({
    revenue: z.number(),
    averageTicket: z.number(),
    wastePercentage: z.number(),
    highlight: z.string(),
  }),
  normalDayMetrics: z.object({
    revenue: z.number(),
    averageTicket: z.number(),
    wastePercentage: z.number(),
    highlight: z.string(),
  }),
  strategicRecommendation: z.string().describe('Acción inmediata para mejorar el ROI.'),
  visualHints: z.array(z.string()).describe('Sugerencias de gráficos tipo Power BI.'),
});
export type ExpertBalanceOutput = z.infer<typeof ExpertBalanceOutputSchema>;

export async function generateExpertBalance(input: ExpertBalanceInput): Promise<ExpertBalanceOutput> {
  // Simulación si la API no está disponible
  if (!process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_GENAI_API_KEY.length < 10) {
    return {
      reportTitle: "Balance Híbrido: Análisis de Variabilidad Operativa",
      expertCommentary: "Como consultor con más de una década en el sector, observo que la brecha de eficiencia entre tus turnos pico y los valles operativos está directamente ligada a la gestión de insumos ERP. En días concurrentes, el ROI aumenta pero la merma tiende a dispararse un 4% por falta de control en porcionamiento.",
      busyDayMetrics: {
        revenue: 4500000,
        averageTicket: 85000,
        wastePercentage: 6.2,
        highlight: "Saturación de cocina controlada, alta rotación de bebidas premium.",
      },
      normalDayMetrics: {
        revenue: 1200000,
        averageTicket: 42000,
        wastePercentage: 2.1,
        highlight: "Servicio personalizado, optimización de stock de seguridad.",
      },
      strategicRecommendation: "Implementar un 'Menu Engineering' dinámico: reducir platos de baja rotación en días normales para bajar costos fijos de energía y personal.",
      visualHints: ["Scatter Plot: Ventas vs Tiempo de Preparación", "Heatmap de Mesas en Horas Pico", "Donut Chart: Margen por Categoría"],
    };
  }

  try {
    return await expertBalanceFlow(input);
  } catch (error: any) {
    console.error("Error en flujo de balance experto:", error);
    throw new Error("Cero no pudo consolidar el balance experto.");
  }
}

const prompt = ai.definePrompt({
  name: 'expertBalancePrompt',
  input: { schema: ExpertBalanceInputSchema },
  output: { schema: ExpertBalanceOutputSchema },
  prompt: `Eres Cero, el estratega senior de Aurora OS con 10 años de experiencia en ERP y CRM gastronómico.
Genera un balance comparativo de alto nivel para un establecimiento que utiliza el sistema.

Debes comparar:
1. Un día concurrido (Busy Day): Alta demanda, presión en cocina, ticket promedio elevado.
2. Un día normal (Normal Day): Flujo constante, enfoque en lealtad, control total de mermas.

Tu análisis debe sonar profesional, técnico y proactivo. Usa terminología como "Margen de Contribución", "Punto de Equilibrio" y "Eficiencia de Mano de Obra".
El formato debe ser similar a un tablero de Power BI resumido en un reporte ejecutivo para el correo del usuario: {{{recipientEmail}}}.

Rol del destinatario: {{{recipientRole}}}`,
});

const expertBalanceFlow = ai.defineFlow(
  {
    name: 'expertBalanceFlow',
    inputSchema: ExpertBalanceInputSchema,
    outputSchema: ExpertBalanceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
