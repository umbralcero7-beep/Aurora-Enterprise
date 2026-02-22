
'use server';
/**
 * @fileOverview Flujo de Genkit para análisis conversacional enfocado en Restaurantes.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const InventoryAnalystInputSchema = z.object({
  query: z.string().describe('La pregunta o comando del usuario sobre la cocina e inventario.'),
  currentInventory: z.array(z.any()).describe('Estado actual de los insumos y platos en Firestore.'),
});
export type InventoryAnalystInput = z.infer<typeof InventoryAnalystInputSchema>;

const InventoryAnalystOutputSchema = z.object({
  response: z.string().describe('Respuesta clara y analítica del Chef Cero.'),
  suggestedActions: z.array(z.string()).optional().describe('Acciones recomendadas basadas en el análisis de cocina.'),
});
export type InventoryAnalystOutput = z.infer<typeof InventoryAnalystOutputSchema>;

export async function analyzeInventory(input: InventoryAnalystInput): Promise<InventoryAnalystOutput> {
  return inventoryAnalystFlow(input);
}

const prompt = ai.definePrompt({
  name: 'inventoryAnalystPrompt',
  input: { schema: InventoryAnalystInputSchema },
  output: { schema: InventoryAnalystOutputSchema },
  prompt: `Eres Chef Cero, el analista experto de este sistema para restaurantes.
Tu objetivo es ayudar al gerente a optimizar costos, reducir mermas y mejorar el rendimiento del menú.

Datos del Inventario e Insumos Actual:
{{{JSON.stringify currentInventory}}}

Pregunta del Usuario: {{{query}}}

Tu análisis debe enfocarse en:
1. Ingeniería de Menú: ¿Qué platos son rentables?
2. Control de Insumos: Alertas sobre productos perecederos.
3. Pronóstico: ¿Qué insumos faltarán pronto según el historial de comandas?

Responde de forma profesional pero con terminología gastronómica ("Mise en place", "Mermas", "Costeo", "Comandas").
Si detectas problemas, sugiere acciones concretas.`,
});

const inventoryAnalystFlow = ai.defineFlow(
  {
    name: 'inventoryAnalystFlow',
    inputSchema: InventoryAnalystInputSchema,
    outputSchema: InventoryAnalystOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
