
'use server';
/**
 * @fileOverview Flujo de Genkit para análisis de datos provenientes de Excel.
 * Estructura: Categoría, Producto, Descripción, Precio 1.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExcelAnalysisInputSchema = z.object({
  filename: z.string().describe('Nombre del archivo subido.'),
  rawData: z.array(z.any()).describe('Datos crudos extraídos del Excel.'),
});
export type ExcelAnalysisInput = z.infer<typeof ExcelAnalysisInputSchema>;

const ExcelAnalysisOutputSchema = z.object({
  status: z.enum(['clean', 'warning', 'error']).describe('Estado de calidad de los datos.'),
  summary: z.string().describe('Resumen del análisis realizado por Cero.'),
  suggestions: z.array(z.string()).describe('Sugerencias de corrección o mejora de datos.'),
  detectedCategories: z.array(z.string()).optional(),
});
export type ExcelAnalysisOutput = z.infer<typeof ExcelAnalysisOutputSchema>;

const ExcelAnalysisPromptInputSchema = z.object({
  filename: z.string(),
  dataString: z.string(),
});

export async function analyzeExcelData(input: ExcelAnalysisInput): Promise<ExcelAnalysisOutput> {
  // Simulación para pruebas del usuario con la nueva estructura
  if (!process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_GENAI_API_KEY.length < 10) {
    const categories = Array.from(new Set(input.rawData.map(item => item.Categoría || "General")));
    return {
      status: 'clean',
      summary: `Cero (Simulación): He analizado el archivo "${input.filename}". He identificado ${input.rawData.length} productos distribuidos en ${categories.length} categorías. Los precios parecen seguir una estructura de costos estándar.`,
      suggestions: [
        "Verifica que la columna 'Precio 1' contenga el valor base de venta.",
        "Se recomienda detallar más la 'Descripción' para optimizar la ingeniería de menú."
      ],
      detectedCategories: categories as string[]
    };
  }

  try {
    return await excelAnalysisFlow(input);
  } catch (error: any) {
    console.error("Error en flujo de análisis Excel:", error);
    return {
      status: 'warning',
      summary: "Cero detectó una interrupción en el enlace de IA, pero los datos parecen ser procesables manualmente.",
      suggestions: ["Verifica manualmente la columna de precios antes de confirmar."],
      detectedCategories: []
    };
  }
}

const prompt = ai.definePrompt({
  name: 'excelAnalysisPrompt',
  input: { schema: ExcelAnalysisPromptInputSchema },
  output: { schema: ExcelAnalysisOutputSchema },
  prompt: `Eres Cero, el cerebro estratégico de Aurora. Acaban de subir un archivo llamado "{{{filename}}}".
Analiza estos datos de un Excel de restaurante con la siguiente estructura:
- Categoría: Agrupador del menú.
- Producto: Nombre del plato.
- Descripción: Detalle de ingredientes.
- Precio 1: Valor de venta.

Datos: {{{dataString}}}

Tu misión:
1. Validar integridad de campos.
2. Dar un resumen profesional sobre la carga.
3. Sugerir optimizaciones inmediatas para el ROI.

Responde en formato JSON.`,
});

const excelAnalysisFlow = ai.defineFlow(
  {
    name: 'excelAnalysisFlow',
    inputSchema: ExcelAnalysisInputSchema,
    outputSchema: ExcelAnalysisOutputSchema,
  },
  async (input) => {
    const dataString = JSON.stringify(input.rawData, null, 2);
    const { output } = await prompt({
      filename: input.filename,
      dataString,
    });
    return output!;
  }
);
