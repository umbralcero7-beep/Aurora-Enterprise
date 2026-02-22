'use server';
/**
 * @fileOverview Flujo de Genkit para análisis de datos provenientes de Excel.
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
  return excelAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'excelAnalysisPrompt',
  input: { schema: ExcelAnalysisPromptInputSchema },
  output: { schema: ExcelAnalysisOutputSchema },
  prompt: `Eres Cero, el asistente inteligente de Aurora. Acaban de subir un archivo llamado "{{{filename}}}".
Analiza los siguientes datos extraídos de un Excel:

Datos: {{{dataString}}}

Tu tarea es:
1. Detectar si faltan campos críticos (Nombre, SKU, Precio, Stock).
2. Identificar posibles duplicados o errores de formato.
3. Sugerir mejoras (ej: categorizar mejor un producto).
4. Dar un resumen profesional de lo que se va a importar.

Responde en formato JSON estructurado.`,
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
