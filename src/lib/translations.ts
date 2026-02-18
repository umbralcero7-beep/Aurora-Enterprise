export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Dashboard",
      inventory: "Inventory",
      products: "Products",
      movements: "Movements",
      categories: "Categories",
      costs: "Cost Management",
      ai: "AI Analysis",
      demand: "Demand Prediction",
      anomalies: "Anomaly Detection",
      reports: "Reports",
      auditing: "Auditing",
      settings: "Settings",
      logout: "Logout",
      management: "Management",
      philosophy: "System Philosophy"
    },
    dashboard: {
      title: "System Overview",
      subtitle: "Welcome back, Admin. Here's what's happening today.",
      totalValue: "Total Inventory Value",
      monthlySales: "Monthly Sales",
      lowStock: "Low Stock Alerts",
      warehouses: "Active Warehouses",
      salesVsInventory: "Sales vs Inventory Levels",
      recentMovements: "Recent Movements",
      lastMonth: "from last month",
      safetyThreshold: "Items below safety threshold",
      operational: "All systems operational",
      viewAll: "View All Movements"
    },
    philosophy: {
      title: "Why Aurora?",
      subtitle: "The competitive edge of AI-driven logistics.",
      comparisonTitle: "Aurora vs Traditional ERPs",
      traditional: "Traditional (SAP/Odoo)",
      aurora: "Aurora AI",
      points: {
        intelligence: {
          title: "Intelligence",
          desc1: "Deterministic: Fixed rules and manual triggers.",
          desc2: "Generative: Proactive reasoning and pattern detection."
        },
        speed: {
          title: "Implementation",
          desc1: "Months/Years: Complex setups and consultant-heavy.",
          desc2: "Days: Modular, serverless, and ready to scale."
        },
        ux: {
          title: "User Experience",
          desc1: "Legacy: Dense menus and steep learning curves.",
          desc2: "Modern: Intuitive, clean, and mobile-ready."
        }
      }
    },
    chat: {
      title: "Aurora AI Analyst",
      placeholder: "Ask about your inventory...",
      send: "Send",
      thinking: "Analyzing data...",
      suggested: "Suggested Actions",
      welcome: "Hello! I am Aurora. How can I help you optimize your inventory today?"
    },
    common: {
      search: "Search...",
      filter: "Filters",
      export: "Export",
      newProduct: "New Product",
      actions: "Actions",
      language: "Language",
      english: "English",
      spanish: "Spanish"
    }
  },
  es: {
    nav: {
      dashboard: "Panel",
      inventory: "Inventario",
      products: "Productos",
      movements: "Movimientos",
      categories: "Categorías",
      costs: "Gestión de Costos",
      ai: "Análisis IA",
      demand: "Predicción de Demanda",
      anomalies: "Detección de Anomalías",
      reports: "Reportes",
      auditing: "Auditoría",
      settings: "Configuración",
      logout: "Cerrar Sesión",
      management: "Gestión",
      philosophy: "Filosofía del Sistema"
    },
    dashboard: {
      title: "Vista General",
      subtitle: "Bienvenido, Admin. Esto es lo que sucede hoy.",
      totalValue: "Valor Total del Inventario",
      monthlySales: "Ventas Mensuales",
      lowStock: "Alertas Stock Bajo",
      warehouses: "Almacenes Activos",
      salesVsInventory: "Ventas vs Inventario",
      recentMovements: "Movimientos Recientes",
      lastMonth: "desde el mes pasado",
      safetyThreshold: "Artículos bajo el umbral de seguridad",
      operational: "Sistemas operativos",
      viewAll: "Ver todos los movimientos"
    },
    philosophy: {
      title: "¿Por qué Aurora?",
      subtitle: "La ventaja competitiva de la logística impulsada por IA.",
      comparisonTitle: "Aurora vs ERPs Tradicionales",
      traditional: "Tradicional (SAP/Odoo)",
      aurora: "Aurora AI",
      points: {
        intelligence: {
          title: "Inteligencia",
          desc1: "Determinista: Reglas fijas y activadores manuales.",
          desc2: "Generativa: Razonamiento proactivo y detección de patrones."
        },
        speed: {
          title: "Implementación",
          desc1: "Meses/Años: Configuraciones complejas y muchos consultores.",
          desc2: "Días: Modular, serverless y listo para escalar."
        },
        ux: {
          title: "Experiencia de Usuario",
          desc1: "Legado: Menús densos y curvas de aprendizaje pronunciadas.",
          desc2: "Moderno: Intuitivo, limpio y listo para móviles."
        }
      }
    },
    chat: {
      title: "Analista Aurora AI",
      placeholder: "Pregunta sobre tu inventario...",
      send: "Enviar",
      thinking: "Analizando datos...",
      suggested: "Acciones Sugeridas",
      welcome: "¡Hola! Soy Aurora. ¿Cómo puedo ayudarte a optimizar tu inventario hoy?"
    },
    common: {
      search: "Buscar...",
      filter: "Filtros",
      export: "Exportar",
      newProduct: "Nuevo Producto",
      actions: "Acciones",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español"
    }
  }
};