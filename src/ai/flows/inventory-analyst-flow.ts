
'use server';
/**
 * @fileOverview Flujo de Genkit para análisis conversacional del inventario.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const InventoryAnalystInputSchema = z.object({
  query: z.string().describe('La pregunta o comando del usuario sobre el inventario.'),
  currentInventory: z.array(z.any()).describe('Estado actual de los productos en Firestore.'),
});
export type InventoryAnalystInput = z.infer<typeof InventoryAnalystInputSchema>;

const InventoryAnalystOutputSchema = z.object({
  response: z.string().describe('Respuesta clara y analítica del asistente.'),
  suggestedActions: z.array(z.string()).optional().describe('Acciones recomendadas basadas en el análisis.'),
});
export type InventoryAnalystOutput = z.infer<typeof InventoryAnalystOutputSchema>;

export async function analyzeInventory(input: InventoryAnalystInput): Promise<InventoryAnalystOutput> {
  return inventoryAnalystFlow(input);
}

const prompt = ai.definePrompt({
  name: 'inventoryAnalystPrompt',
  input: { schema: InventoryAnalystInputSchema },
  output: { schema: InventoryAnalystOutputSchema },
  prompt: `Eres Aurora AI, el analista experto de este sistema de inventario.
Tu objetivo es ayudar al usuario a entender sus datos y tomar mejores decisiones de compra y stock.

Datos del Inventario Actual:
{{{JSON.stringify currentInventory}}}

Pregunta del Usuario: {{{query}}}

Analiza los datos, identifica tendencias, riesgos de stockout o sobrestock, y responde de forma profesional. 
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
