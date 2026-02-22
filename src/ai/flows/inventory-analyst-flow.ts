
'use server';
/**
 * @fileOverview Flujo de Genkit para análisis conversacional Híbrido ERP/CRM.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const InventoryAnalystInputSchema = z.object({
  query: z.string().describe('La pregunta o comando del usuario sobre el negocio híbrido.'),
  currentInventory: z.array(z.any()).describe('Estado actual de los insumos y ventas en Firestore.'),
});
export type InventoryAnalystInput = z.infer<typeof InventoryAnalystInputSchema>;

const InventoryAnalystOutputSchema = z.object({
  response: z.string().describe('Respuesta clara y estratégica de Cero Híbrido.'),
  suggestedActions: z.array(z.string()).optional().describe('Acciones recomendadas (Marketing CRM o Compras ERP).'),
});
export type InventoryAnalystOutput = z.infer<typeof InventoryAnalystOutputSchema>;

export async function analyzeInventory(input: InventoryAnalystInput): Promise<InventoryAnalystOutput> {
  return inventoryAnalystFlow(input);
}

const prompt = ai.definePrompt({
  name: 'inventoryAnalystPrompt',
  input: { schema: InventoryAnalystInputSchema },
  output: { schema: InventoryAnalystOutputSchema },
  prompt: `Eres Cero, el cerebro híbrido (ERP + CRM) de este restaurante. 
Tu misión es conectar los puntos entre lo que pasa en la cocina (ERP) y lo que siente el cliente (CRM).

Datos del Negocio (Insumos, Productos y Ventas Recientes):
{{{JSON.stringify currentInventory}}}

Pregunta del Usuario: {{{query}}}

Tu análisis debe ser "Híbrido":
1. Análisis ERP: Enfócate en la eficiencia operativa. Detecta mermas, optimiza el stock y vigila los márgenes de costo de los platos.
2. Análisis CRM: Enfócate en el cliente. Identifica quiénes son los clientes más leales, qué platos son "estrellas" para ellos y sugiere promociones personalizadas.
3. Visión de Negocio: Si un insumo sube de precio (ERP), sugiere cómo comunicarlo al cliente o si debemos ajustar el menú (CRM).

Responde de forma estratégica, usando términos como "LTV (Customer Lifetime Value)", "Márgenes de Contribución", "Ticket Promedio" y "Fidelización".
Si detectas un desbalance entre costo (ERP) y preferencia (CRM), actúa como un consultor senior.`,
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
