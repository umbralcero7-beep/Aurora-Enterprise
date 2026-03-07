# 🌅 Aurora OS — Dossier Técnico de Patente (V5.0)
## Documento de Soporte para Propiedad Intelectual — Umbral Cero

Este documento ha sido redactado para la protección legal, registro de patente y revisión técnica de **Aurora OS**, el sistema operativo estratégico para gastronomía de élite.

---

## 🏗️ 1. Arquitectura Tecnológica (The Stack)
Aurora no es una página web; es una **Aplicación de Página Única (SPA) Progresiva** construida sobre infraestructura de alta respuesta.

- **Lenguaje Principal**: TypeScript (Superset de JavaScript que garantiza código libre de errores de tipado).
- **Framework Frontend**: Next.js 15 (App Router) - El estándar más moderno para aplicaciones web de alto rendimiento.
- **Motor de Interfaz**: React 19 con ShadCN UI y Tailwind CSS (Diseño atómico basado en componentes).
- **Cerebro (IA)**: Google Gemini 2.0 Flash orquestado vía Genkit (Inferencia de baja latencia).
- **Persistencia de Datos**: Firebase Firestore (NoSQL) con sincronización en tiempo real.
- **Seguridad**: Protocolo Cero Trust (JWT, Firebase Auth y Reglas de Seguridad a nivel de base de datos).

---

## 🧠 2. Innovaciones y "Claims" de Patente
Los siguientes módulos representan la novedad técnica de Aurora frente a competidores tradicionales:

### 2.1 Cero AI: Auditoría Predictiva
A diferencia de un ERP tradicional que solo guarda datos, el motor **Cero** utiliza modelos de lenguaje extensos (LLM) para:
- Auditar archivos Excel antes de la inyección (Detección de anomalías en cargos y costos).
- Forecasting de demanda basado en histórico de comandas.
- Análisis de ROI conversacional (Chat BI).

### 2.2 Persistencia Híbrida (Modo Offline Real)
Aurora utiliza un motor de persistencia multi-capa. Si la conexión a internet falla, el sistema conmuta automáticamente a **IndexedDB** en el navegador del usuario, permitiendo seguir facturando y despachando sin pérdida de datos. La sincronización es atómica una vez que vuelve la red.

### 2.3 Aislamiento de Roles Contextual
El sistema reconfigura su DOM (Document Object Model) basándose en el "Claim" de autoridad del usuario. Un mesero no solo tiene el acceso denegado a las finanzas; su interfaz física cambia para optimizar la velocidad de toma de pedido, eliminando distracciones.

### 2.4 Deep HR & Payroll Engine
Integración nativa de cálculos prestacionales (liquidaciones proyectadas) cruzadas con el ticket promedio por sede, permitiendo medir la rentabilidad del talento humano en tiempo real.

---

## 📁 3. Guía para Revisión de Código (Code Review)
Si un perito o auditor revisa el código fuente, estos son los archivos clave que demuestran la propiedad intelectual de Umbral Cero:

### A. Definición de la Entidad (Blueprint)
- **Ruta**: `docs/backend.json`
- **Por qué mostrarlo**: Define la estructura lógica y relacional de todo el ecosistema. Es el mapa genético del sistema.

### B. Lógica de Inteligencia Artificial
- **Ruta**: `src/ai/flows/*.ts` (especialmente `hr-analysis-flow.ts` y `inventory-analyst-flow.ts`)
- **Por qué mostrarlo**: Demuestra la implementación propietaria de flujos de IA que no existen en otros sistemas POS.

### C. Seguridad y Acceso (Cero Trust)
- **Ruta**: `firestore.rules` y `src/app/settings/users/page.tsx`
- **Por qué mostrarlo**: Prueba el blindaje de los datos y cómo solo los usuarios en la "White-list" pueden operar.

### D. Gestión de Estados y Persistencia
- **Ruta**: `src/firebase/index.ts`
- **Por qué mostrarlo**: Aquí reside la configuración de la persistencia offline y la sincronización con la nube.

---

## 🛡️ 4. Declaración de Marca
**Umbral Cero** es el fabricante y dueño único de los derechos de explotación de Aurora OS. El código ha sido diseñado bajo principios de **Soberanía Tecnológica**, lo que significa que no depende de terceros para sus cálculos financieros o lógicas de negocio críticas.

**Desarrollado por Umbral Cero — Tecnología de precisión.**
