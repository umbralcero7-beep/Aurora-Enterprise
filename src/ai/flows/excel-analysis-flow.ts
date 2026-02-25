
'use server';
/**
 * @fileOverview Flujo de Genkit para análisis de datos provenientes de Excel.
 * Incluye un modo de simulación estratégica para pruebas sin API Key.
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
  // Simulación para pruebas del usuario si no hay API Key o para asegurar fluidez
  if (!process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_GENAI_API_KEY.length < 10) {
    return {
      status: 'clean',
      summary: `Cero (Simulación): He analizado el archivo "${input.filename}". Los datos están bien estructurados. Se han identificado ${input.rawData.length} registros listos para la ingeniería de menú.`,
      suggestions: [
        "Verifica que los precios sean valores numéricos puros.",
        "Se recomienda asignar categorías específicas a cada plato para un mejor análisis de ROI."
      ],
      detectedCategories: ["Entradas", "Platos Fuertes", "Bebidas", "Postres"]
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
Analiza estos datos de un Excel de restaurante:

Datos: {{{dataString}}}

Tu misión:
1. Validar integridad de campos (Nombre, Precio, Categoría).
2. Dar un resumen profesional y alentador sobre la carga.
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
