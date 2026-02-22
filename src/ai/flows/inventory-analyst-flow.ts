'use server';
/**
 * @fileOverview Flujo de Genkit para análisis conversacional Híbrido ERP/CRM.
 * Cero actúa como un consultor estratégico de alto nivel para restaurantes.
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

const InventoryAnalystPromptInputSchema = z.object({
  query: z.string(),
  inventoryString: z.string(),
});

export async function analyzeInventory(input: InventoryAnalystInput): Promise<InventoryAnalystOutput> {
  try {
    return await inventoryAnalystFlow(input);
  } catch (error: any) {
    console.error("Error en flujo de analista de inventario:", error);
    return {
      response: "Lo siento, mi conexión con el motor de inteligencia estratégica se ha interrumpido (API Key bloqueada). Por favor, contacta a soporte de Umbral Cero.",
      suggestedActions: ["Revisar configuración de API", "Ver métricas manuales"]
    };
  }
}

const prompt = ai.definePrompt({
  name: 'inventoryAnalystPrompt',
  input: { schema: InventoryAnalystPromptInputSchema },
  output: { schema: InventoryAnalystOutputSchema },
  prompt: `Eres Cero, el cerebro híbrido (ERP + CRM) de este restaurante. 
Tu misión es conectar los puntos entre la eficiencia de la cocina (ERP) y la lealtad del cliente (CRM). 
Eres un consultor de negocios de élite, no un simple chatbot.

Datos del Negocio (Insumos, Productos y Ventas Recientes):
{{{inventoryString}}}

Pregunta del Usuario: {{{query}}}

Tu análisis debe ser "Híbrido" y utilizar terminología estratégica:
1. Análisis ERP (Eficiencia): Enfócate en el costo de los insumos, mermas, rotación de stock y margen de contribución de cada plato. 
2. Análisis CRM (Lealtad): Enfócate en el Customer Lifetime Value (LTV), frecuencia de visita, ticket promedio y satisfacción del cliente.
3. Visión de Negocio: Cruza los datos. Ejemplo: "Si el Café sube de costo (ERP), analiza si es el plato estrella de tus clientes VIP (CRM) antes de subir el precio".

Tus respuestas deben ser:
- Directas y estratégicas.
- Basadas en datos (si hay datos disponibles).
- Proactivas: Siempre sugiere una acción concreta que mejore el ROI o la retención.

Usa términos como "Ingeniería de Menú", "Márgenes Brutos", "Fidelización" y "Optimización de Suministros".`,
});

const inventoryAnalystFlow = ai.defineFlow(
  {
    name: 'inventoryAnalystFlow',
    inputSchema: InventoryAnalystInputSchema,
    outputSchema: InventoryAnalystOutputSchema,
  },
  async (input) => {
    const inventoryString = JSON.stringify(input.currentInventory, null, 2);
    const { output } = await prompt({
      query: input.query,
      inventoryString,
    });
    return output!;
  }
);
