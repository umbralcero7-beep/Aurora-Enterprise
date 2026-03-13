
# 🌅 Aurora OS — Manual Maestro de Operaciones (V10.5)
## Reporte Detallado de Ecosistema — Ingeniería de Alto Rendimiento

Este manual constituye el reporte técnico definitivo de cada núcleo, ventana y funcionalidad de **Aurora OS**, diseñado por **Umbral Cero**.

---

## 🖥️ 1. Dashboard (Inicio) — Núcleo de Comando
El centro de mando para la toma de decisiones basada en datos.
- **Ventan de Estadísticas Rápidas**: Muestra Ventas, Gastos y Balance Neto en tiempo real.
- **Cero Command (IA)**: Ventana interactiva con el "Simulador de Red" para validar el modo Offline.
- **Botón "Ver Tutorial"**: Guía visual interactiva sobre los protocolos V4.5.
- **Checklist de Prioridades**: Lista de tareas críticas (ej: Auditoría de Insumos) sincronizada por sede.

## 🧾 2. Smart POS — Terminal de Venta Híbrida
Diseñado para operaciones de flujo masivo y cumplimiento fiscal.
- **Tabs "Venta Rápida" vs "Plano Salón"**: Cambia entre atención en barra y gestión de mesas ocupadas.
- **Buscador de Carta**: Filtro instantáneo por nombre o categoría.
- **Switch "Factura Electrónica"**: Activa el protocolo de despacho UBL 2.1 vía Cero AI.
- **Calculadora de Efectivo**: Botones rápidos ($10k, $20k, etc.) para cálculo automático de vueltos.
- **Botón "Cobrar"**: Registra la transacción en IndexedDB (instantáneo) y dispara la sincronización Cloud.
- **Botón "Imprimir Copia"**: Genera ticket fiscal en impresora térmica.

## 🛒 3. Comandas — Interfaz Meseros
Optimizado para dispositivos móviles en condiciones de red inestables.
- **Selector de Mesa y Pax**: Controla el número de mesa y cantidad de comensales.
- **Lista de Platos con Imagen**: Visualización rápida para evitar errores en la toma.
- **Botón "Enviar a Cocina"**: Despacho atómico que notifica al KDS instantáneamente.
- **Carrito Desplegable**: Resumen detallado antes de la confirmación final.

## 👨‍🍳 4. Monitor de Cocina (KDS) — Gestión de Producción
Orquestación en tiempo real de la línea de fuego.
- **Tarjetas de Comanda**: Desglose de ítems con cronómetro de antigüedad (color dinámico según retraso).
- **Badge de Estado (NUEVA / EN PROCESO)**: Indica la etapa de preparación.
- **Botón "Comenzar Preparación"**: Cambia el estado a 'Preparing' y notifica al POS.
- **Botón "Marcar como Lista"**: Notifica al mesero que la mesa está lista para servir.

## 🚚 5. Gestión de Domicilios — Logística Externa
Integración de CRM y control de despachos.
- **Búsqueda CRM (Teléfono)**: Reconoce automáticamente al cliente y carga su dirección histórica.
- **Selector de Platos**: Permite armar la comanda de domicilio similar al POS.
- **Botón "Despachar e Imprimir (x2)"**: Genera automáticamente la copia para el **Motorizado** y la copia para la **Recepción**.
- **Estados de Envío**: Botones para cambiar entre 'En Camino' y 'Entregado' con trazabilidad de tiempos.
- **Botón "Anular"**: Protocolo de baja auditada que exige motivo obligatorio.

## ⚖️ 6. Control Fiscal — El Cerebro Contable
Auditoría de tres niveles para la protección del patrimonio.
- **Botón "Auditoría Parcial (X)"**: Muestra ventas acumuladas sin cerrar la jornada.
- **Botón "Venta Detallada"**: Imprime el consolidado exacto de ítems vendidos por canal (Sala vs. Domicilios).
- **Botón "Cerrar Jornada (Z)"**: Dispara el protocolo de cierre final.
- **Ventana "Conteo de Caja"**: Obliga al usuario a ingresar el efectivo físico para detectar descuadres.
- **Impresión Automática Z**: Genera el soporte legal con campos para firmas administrativas.

## 📁 7. Facturas — Historial Transaccional
Registro histórico inalterable para auditorías externas.
- **Buscador Universal**: Filtra por NIT, cliente o número de factura.
- **Botón "Exportar Auditoría"**: Genera un archivo Excel (.xlsx) con el detalle fiscal para contabilidad.
- **Visualizador UBL 2.1**: Modal que muestra la representación gráfica legal de la factura electrónica.

## 👥 8. Deep HR — Gestión de Talento
Administración legal y operativa del capital humano.
- **Botón "Inyección Masiva"**: Carga de personal desde Excel auditado por Cero AI.
- **Ventana "Proyectar Liquidaciones"**: Calcula pasivos laborales basados en fecha de ingreso y salario.
- **Botón "Reporte Horas Extra"**: Monitor de sobrecostos operativos.
- **Directorio de Personal**: Gestión de estados (Activo, Vacaciones, Retirado).

## 📦 9. Unified Supply Chain (Inventario)
Gestión de activos bajo lógica ERP (Dynamics/NetSuite style).
- **Tabs: Carta, Insumos, Proveedores, Logística**: Separación lógica de la cadena de suministro.
- **Inyección de Insumos**: Carga masiva de materia prima con validación de SKU.
- **Control de Stock Crítico**: Alertas visuales para productos con bajo inventario.

## 📈 10. Costos ERP — Inteligencia Financiera
Valoración de activos y optimización de márgenes.
- **Selector de Valoración**: Cambia dinámicamente entre métodos **FIFO (PEPS)**, **LIFO (UEPS)** y **PONDERADO**.
- **Botón "Recalcular Márgenes"**: Sincroniza costos de insumos con precios de carta.
- **Botón "Generar Balance Maestro"**: Cero AI analiza el ROI y emite recomendaciones de "Consultoría Senior".

## ⚙️ 11. Ajustes y Venues — Soberanía Global
Configuración de infraestructura y seguridad.
- **Control Multi-Marca**: Ventana para crear unidades independientes (ej: Frutas y Sabores vs Pikate).
- **Autoridad Personal**: Ventana de White-list para autorizar correos y asignar roles/sedes.
- **Configuración DIAN**: Enlace técnico para facturación electrónica (Technical Key y Test Set ID).

---
**Desarrollado por Umbral Cero — Tecnología de precisión.**
