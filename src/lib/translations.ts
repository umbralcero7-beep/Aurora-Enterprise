
export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Dashboard",
      pos: "Point of Sale (POS)",
      menu: "Menu Management",
      products: "Products & Stock",
      orders: "Active Orders",
      invoices: "Invoicing",
      reports: "Sales Reports",
      settings: "Settings",
      logout: "Logout",
      management: "Restaurant OPS",
      philosophy: "System Philosophy"
    },
    dashboard: {
      title: "Operation Control",
      subtitle: "Real-time overview of your restaurant's health.",
      totalValue: "Inventory Value",
      monthlySales: "Monthly Transactions",
      lowStock: "Alerts",
      warehouses: "Active Locations",
      lastMonth: "vs last month",
      safetyThreshold: "Below safety limit",
      operational: "Operational Nodes",
      salesVsInventory: "Sales vs Inventory",
      recentMovements: "Recent Activity",
      viewAll: "View full log"
    },
    pos: {
      title: "New Transaction",
      tables: "Tables",
      cart: "Current Order",
      total: "Total",
      checkout: "Finalize & Bill",
      print: "Print Receipt",
      fiscal: "Fiscal Invoice",
      electronic: "Electronic Invoice",
      emptyCart: "The cart is empty",
      search: "Search menu...",
      categories: "Categories"
    },
    philosophy: {
      title: "Aurora OS Philosophy",
      subtitle: "The next generation of restaurant management.",
      comparisonTitle: "Traditional ERP vs Aurora",
      traditional: "Traditional Systems (SAP/Odoo)",
      aurora: "Aurora OS (AI-Native)",
      points: {
        intelligence: {
          title: "Intelligence",
          desc1: "Reactive reports based on past data.",
          desc2: "Proactive reasoning with GenAI."
        },
        speed: {
          title: "Speed",
          desc1: "Months of implementation.",
          desc2: "Instant cloud deployment."
        },
        ux: {
          title: "User Experience",
          desc1: "Complex menus and steep learning curve.",
          desc2: "Intuitive, chat-driven interface."
        }
      }
    },
    chat: {
      title: "Aurora Analyst",
      welcome: "Hello! I am Aurora AI. How can I help you optimize your restaurant today?",
      placeholder: "Ask about your inventory...",
      thinking: "Analyzing data...",
      suggested: "Suggested Actions"
    },
    common: {
      search: "Search...",
      filter: "Filters",
      export: "Export",
      save: "Save",
      cancel: "Cancel",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      newProduct: "New Item"
    }
  },
  es: {
    nav: {
      dashboard: "Panel de Control",
      pos: "Punto de Venta (POS)",
      menu: "Gestión de Menú",
      products: "Productos y Stock",
      orders: "Pedidos Activos",
      invoices: "Facturación",
      reports: "Reportes de Venta",
      settings: "Configuración",
      logout: "Cerrar Sesión",
      management: "Operaciones",
      philosophy: "Filosofía"
    },
    dashboard: {
      title: "Control de Operaciones",
      subtitle: "Vista en tiempo real del estado de tu restaurante.",
      totalValue: "Valor del Inventario",
      monthlySales: "Transacciones Mes",
      lowStock: "Alertas",
      warehouses: "Sedes Activas",
      lastMonth: "vs mes anterior",
      safetyThreshold: "Bajo límite de seguridad",
      operational: "Nodos operativos",
      salesVsInventory: "Ventas vs Inventario",
      recentMovements: "Actividad Reciente",
      viewAll: "Ver registro completo"
    },
    pos: {
      title: "Nueva Transacción",
      tables: "Mesas",
      cart: "Pedido Actual",
      total: "Total",
      checkout: "Finalizar y Facturar",
      print: "Imprimir Recibo",
      fiscal: "Factura Fiscal",
      electronic: "Factura Electrónica",
      emptyCart: "El carrito está vacío",
      search: "Buscar en el menú...",
      categories: "Categorías"
    },
    philosophy: {
      title: "Filosofía Aurora OS",
      subtitle: "La próxima generación en gestión de restaurantes.",
      comparisonTitle: "ERP Tradicional vs Aurora",
      traditional: "Sistemas Tradicionales (SAP/Odoo)",
      aurora: "Aurora OS (IA-Nativa)",
      points: {
        intelligence: {
          title: "Inteligencia",
          desc1: "Reportes reactivos basados en el pasado.",
          desc2: "Razonamiento proactivo con GenIA."
        },
        speed: {
          title: "Velocidad",
          desc1: "Meses de implementación.",
          desc2: "Despliegue instantáneo en la nube."
        },
        ux: {
          title: "Experiencia",
          desc1: "Menús complejos y curva de aprendizaje lenta.",
          desc2: "Interfaz intuitiva basada en chat."
        }
      }
    },
    chat: {
      title: "Analista Aurora",
      welcome: "¡Hola! Soy Aurora AI. ¿Cómo puedo ayudarte a optimizar tu restaurante hoy?",
      placeholder: "Pregunta sobre tu inventario...",
      thinking: "Analizando datos...",
      suggested: "Acciones Sugeridas"
    },
    common: {
      search: "Buscar...",
      filter: "Filtros",
      export: "Exportar",
      save: "Guardar",
      cancel: "Cancelar",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      newProduct: "Nuevo Ítem"
    }
  }
};
