
# 🌅 Aurora OS — Dossier Técnico de Patente (V5.5)
## Documento de Soporte para Propiedad Intelectual — Umbral Cero

Este documento ha sido redactado para la protección legal, registro de patente y revisión técnica de **Aurora OS**, el sistema operativo estratégico para gastronomía de élite.

---

## 🏢 1. Innovación en Multitenencia (Claim de Patente)
Aurora OS rompe el paradigma de los sistemas POS tradicionales mediante su **Motor de Aislamiento de ADN de Negocio**. 

### 1.1 Soberanía Multi-Marca
A diferencia de otros sistemas, Aurora permite la coexistencia de múltiples marcas comerciales (ej: Frutas y Sabores y Pikate) bajo una misma infraestructura, garantizando:
- **Aislamiento Cero-Cruce**: Los datos están indexados por `businessId` a nivel de reglas de seguridad de base de datos (`firestore.rules`). Ninguna petición puede acceder a datos de otra marca sin la autorización del Súper Usuario.
- **Escalabilidad Elástica**: Se pueden inyectar nuevas unidades de negocio sin necesidad de re-programación, utilizando el protocolo de "Brand Injection".

---

## 🏗️ 2. Arquitectura Tecnológica (The Stack)
Aurora es una **Aplicación de Página Única (SPA) Progresiva** construida sobre infraestructura de alta respuesta.

- **Frontend**: Next.js 15 (App Router) + React 19.
- **Estilo**: ShadCN UI + Tailwind CSS (Diseño atómico).
- **IA**: Google Gemini 2.0 Flash via Genkit (Inferencia estratégica).
- **Backend/DB**: Firebase Firestore con persistencia híbrida (Online/Offline).

---

## 🧠 3. Claims de Innovación Tecnológica

### 3.1 Cero AI: Auditoría Predictiva
El motor **Cero** utiliza LLMs para auditar archivos Excel de nómina e inventario, detectando anomalías antes de la persistencia.

### 3.2 Persistencia Híbrida (Modo Offline Real)
Uso de **IndexedDB** para permitir facturación y despacho ininterrumpido en zonas de baja conectividad, con sincronización atómica posterior.

### 3.3 Aislamiento de Roles Contextual
Reconfiguración dinámica de la interfaz basada en el "Claim" de autoridad del usuario (Mesero vs Admin vs Soporte).

---

## 📁 4. Guía para Revisión de Código (Archivos Críticos)
Para demostrar la propiedad intelectual de Umbral Cero, se deben presentar:

1.  **Blueprint Relacional**: `docs/backend.json` (Define la genética del sistema).
2.  **Lógica de Aislamiento**: `src/app/settings/venues/page.tsx` (Gestión de marcas).
3.  **Flujos de IA**: `src/ai/flows/*.ts` (Demuestra la originalidad del motor Cero).
4.  **Seguridad**: `firestore.rules` (Prueba el blindaje de datos multi-marca).

---

## 🛡️ 5. Declaración de Marca
**Umbral Cero** es el fabricante y dueño único de los derechos de explotación de Aurora OS. El código ha sido diseñado bajo principios de **Soberanía Tecnológica**.

**Desarrollado por Umbral Cero — Tecnología de precisión.**
