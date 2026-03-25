
# 🌅 Aurora OS — Manual Maestro de Operaciones (V4.5)
## Reporte Técnico de Funcionalidades — Ingeniería de Alto Rendimiento

Este manual constituye la base de conocimiento oficial de **Aurora OS**, detallando el propósito de cada módulo, la acción de sus botones y el flujo operativo blindado por **Umbral Cero**.

---

## 🖥️ 1. Dashboard — Núcleo de Comando
El centro de mando para la toma de decisiones basada en datos.
- **Ventan de Estadísticas Rápidas**:
  - **Recaudo Sesión**: Muestra las ventas brutas (POS + Domicilios) acumuladas desde el último cierre Z.
  - **Estado Fiscal**: Indicador dinámico. **"SESIÓN LIMPIA"** (Verde) o **"VENTAS ACTIVAS"** (Naranja).
  - **Último Cierre Z**: Referencia del serial del último reporte definitivo generado.
- **Cero Command (IA)**: 
  - **Switch "Simular Offline"**: Activa el protocolo de resguardo local para pruebas de campo sin internet.
  - **Botón "Ver Tutorial"**: Guía visual interactiva sobre los protocolos V4.5.
- **Checklist de Prioridades**: Tareas críticas (ej: Auditoría de Insumos) con sincronización en tiempo real.

---

## 🧾 2. Smart POS — Terminal de Recaudo
Diseñado para operaciones de flujo masivo y cumplimiento fiscal.
- **Tabs "Venta Rápida" vs "Plano Salón"**: Cambia entre atención en barra (venta directa) y gestión de mesas ocupadas.
- **Switch "Factura Electrónica"**: Abre los campos de Identidad Fiscal (NIT, Email, Dirección) validados por Cero AI.
- **Calculadora de Efectivo**: Botones de denominación rápida ($10k, $20k, etc.) para cálculo automático de vueltos.
- **Botón "Cobrar"**: Registra la transacción en IndexedDB (instantáneo) y dispara la sincronización Cloud.
- **Botón "Imprimir Copia"**: Genera el ticket fiscal en impresora térmica para el cliente.

---

## 🛒 3. Comandas — Interfaz de Servicio
Optimizado para dispositivos móviles en condiciones de red inestables.
- **Selector de Mesa y Pax**: Controla el número de mesa y cantidad de comensales.
- **Selector de Categorías**: Filtro rápido por tipo de plato.
- **Botón "Enviar a Cocina" (FAB)**: Despacho atómico que notifica al Monitor de Cocina instantáneamente.
- **Carrito Desplegable**: Resumen detallado antes de la confirmación final.

---

## 👨‍🍳 4. Monitor de Cocina (KDS) — Gestión de Producción
Orquestación en tiempo real de la línea de fuego.
- **Botón "Comenzar Preparación"**: Cambia el estado de la comanda a 'Preparing' y notifica al mesero.
- **Botón "Marcar como Lista"**: Notifica al mesero que la mesa está lista para servir y genera una alerta visual.
- **Badge de Estado**: Control visual de prioridad (NUEVA vs EN PROCESO).

---

## 🚚 5. Gestión de Domicilios — Logística Externa
Integración de CRM y control de despachos.
- **Búsqueda CRM (Teléfono)**: Reconoce automáticamente al cliente y carga su dirección histórica (Inteligencia Cero).
- **Botón "Despachar e Imprimir (x2)"**: Genera la copia para el **Motorizado** y la copia para la **Recepción**.
- **Estados de Envío**: Botones para cambiar entre 'En Camino' y 'Entregado' con registro de tiempos.
- **Botón "Anular"**: Protocolo de baja auditada que exige número de comanda y motivo obligatorio.

---

## ⚖️ 6. Control Fiscal — Auditoría Maestro
Protección del patrimonio y blindaje contable.
- **Botón "Reporte Parcial (X)"**: Muestra ventas acumuladas sin cerrar la jornada.
- **Protocolo de Cierre (Z)**:
  - **Paso 1 (Base)**: Declaración de efectivo para apertura del día siguiente.
  - **Paso 2 (Físico)**: Ingreso del total de dinero contado en caja.
  - **Paso 3 (Gastos)**: Validación de facturas pagadas con efectivo de la sesión.
  - **Paso 4 (Cierre)**: Conciliación de discrepancias y **Cierre de Sesión Automático**.
- **Historial de Auditorías**: Tabla serializada de todos los cierres previos con búsqueda universal.

---

## 👥 7. Deep HR — Gestión de Talento
Administración legal y operativa del capital humano.
- **Inyección Masiva**: Carga de personal desde Excel auditado por Cero AI.
- **Proyectar Liquidaciones**: Calcula pasivos laborales basados en fecha de ingreso y salario base.
- **Reporte Horas Extra**: Monitor de sobrecostos operativos.
- **Directorio de Personal**: Gestión de estados (Activo, Vacaciones, Retirado) y cargos operativos.

---

## 📦 8. Unified Supply Chain (Inventario)
Gestión de activos bajo lógica ERP (Dynamics/NetSuite style).
- **Tabs: Carta, Insumos, Proveedores**: Separación lógica de la cadena de suministro.
- **Inyección de Insumos**: Carga masiva de materia prima con validación de SKU y Costo.
- **Control de Stock Crítico**: Alertas visuales automáticas para productos con bajo inventario.

---

## 📈 9. Reportes — Inteligencia de Negocios
Consolidación global para la alta gerencia.
- **Botón "Generar Checklist de Inventario"**: Imprime una lista de productos vendidos hoy para verificación física de stock.
- **Cero Consolidated BI**: Chat interactivo para consultar métricas de ROI y eficiencia operativa.
- **Monitor de Revenue Real**: Gráfico dinámico de ventas por canal (Salón vs Domicilios).

---

## ⚙️ 10. Ajustes — Soberanía Global
Configuración de infraestructura y seguridad.
- **Control Multi-Marca**: Creación de unidades independientes (ej: Frutas y Sabores vs Pikate).
- **Autoridad Personal (White-list)**: Autorización de correos, asignación de roles y sedes.
- **Salud del Sistema**:
  - **Auditoría Técnica**: Escaneo de integridad local.
  - **Limpiar Ventas**: Reinicio de contabilidad para sedes de prueba.
  - **Reset Fábrica**: Borrado atómico total (Solo Soporte).

---
**Desarrollado por Umbral Cero — Tecnología de precisión.**
