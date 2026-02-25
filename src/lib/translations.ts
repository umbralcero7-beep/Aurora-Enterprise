
export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Aurora Hub",
      pos: "Service & POS",
      menu: "Menu Engineering",
      products: "Supplies ERP",
      orders: "Kitchen Feed",
      invoices: "Billing CRM",
      reports: "Strategic Intelligence",
      settings: "Global Config",
      users: "Staff Authority",
      profile: "Identity",
      logout: "Exit",
      management: "Operations",
      philosophy: "The Vision",
      fiscalControl: "Fiscal Control"
    },
    fiscal: {
      title: "Fiscal Control",
      subtitle: "Generate X and Z reports for tax compliance.",
      reportX: "Generate Report X",
      reportZ: "Generate Report Z",
      lastReport: "Last Fiscal Event",
      history: "Fiscal History",
      type: "Report Type",
      date: "Execution Date",
      total: "Total Sales",
      tax: "Tax Collected",
      invoices: "Invoice Count",
      printPreview: "Fiscal Print Preview",
      confirmZ: "Are you sure you want to generate a Z Report? This will close the current business day."
    },
    login: {
      title: "Aurora OS",
      subtitle: "Hybrid ERP + CRM Intelligence powered by Cero. Auth via Google.",
      button: "Continue with Google",
      error: "Authorization failed. Please contact your administrator.",
      keepSession: "Stay signed in",
      corporateAccess: "Corporate Access"
    },
    profile: {
      title: "My Identity",
      subtitle: "System role and security clearance."
    },
    users: {
      title: "Staff Authority",
      subtitle: "Authorize Gmail accounts for cross-functional roles.",
      newUser: "Grant Access",
      roles: {
        admin: "Executive Admin",
        waiter: "Front-of-House",
        cashier: "Checkout Ops",
        support: "Systems Lead",
        finance: "Financial Auditor",
        inventory: "Stock Manager"
      }
    },
    dashboard: {
      title: "Business Hub",
      subtitle: "Unified intelligence for high-performance restaurants.",
      totalValue: "ERP Asset Value",
      monthlySales: "CRM Traffic",
      lowStock: "Stock Alerts",
      warehouses: "Operational Nodes",
      lastMonth: "vs prior period",
      safetyThreshold: "Critical levels",
      operational: "LTV Score",
      salesVsInventory: "ROI Analysis",
      recentMovements: "Live Ops Log",
      aiInsights: "Cero Strategic Analysis",
      viewAll: "Full Audit"
    },
    pos: {
      title: "Point of Service",
      tables: "Layout",
      cart: "Strategic Order",
      total: "Net Amount",
      checkout: "Finalize Service",
      print: "Send to Kitchen",
      fiscal: "Fiscal Doc",
      electronic: "E-Invoice",
      emptyCart: "The order is blank",
      search: "Find Item...",
      categories: "Categories",
      customerData: "Customer Intelligence"
    },
    chat: {
      title: "Cero Strategic Analyst",
      welcome: "Systems active. I've synced your ERP costs and CRM behavior. Ready for an ROI audit?",
      placeholder: "Ask about margins, LTV, or efficiency...",
      thinking: "Cero calculating margins...",
      suggested: "Priority Actions"
    },
    common: {
      search: "Search...",
      filter: "Filters",
      export: "Download Excel",
      import: "Upload Excel",
      save: "Commit",
      cancel: "Abort",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      newProduct: "New Sku/Dish",
      loading: "Syncing Hybrid Core...",
      stayConnected: "Stay Connected"
    }
  },
  es: {
    nav: {
      dashboard: "Aurora Hub",
      pos: "Servicio y POS",
      menu: "Ingeniería Menú",
      products: "Insumos ERP",
      orders: "Flujo Cocina",
      invoices: "Facturación CRM",
      reports: "Inteligencia Estratégica",
      settings: "Ajustes Globales",
      users: "Autoridad Personal",
      profile: "Identidad",
      logout: "Salir",
      management: "Operaciones",
      philosophy: "La Visión",
      fiscalControl: "Control Fiscal"
    },
    fiscal: {
      title: "Control Fiscal",
      subtitle: "Generación de reportes X y Z para cumplimiento tributario.",
      reportX: "Generar Reporte X",
      reportZ: "Generar Reporte Z",
      lastReport: "Último Evento Fiscal",
      history: "Historial Fiscal",
      type: "Tipo de Reporte",
      date: "Fecha Ejecución",
      total: "Total Ventas",
      tax: "Impuesto Recaudado",
      invoices: "Cant. Facturas",
      printPreview: "Vista Previa de Impresión Fiscal",
      confirmZ: "¿Estás seguro de generar un Reporte Z? Esto cerrará la jornada fiscal actual."
    },
    login: {
      title: "Aurora OS",
      subtitle: "Inteligencia Híbrida ERP + CRM impulsada por Cero. Google Auth.",
      button: "Continuar con Google",
      error: "Acceso denegado. Contacta al administrador.",
      keepSession: "Mantener sesión abierta",
      corporateAccess: "Acceso Corporativo"
    },
    profile: {
      title: "Mi Identidad",
      subtitle: "Rol en el sistema y nivel de seguridad."
    },
    users: {
      title: "Autoridad Personal",
      subtitle: "Autoriza cuentas de Gmail para roles multifuncionales.",
      newUser: "Dar Acceso",
      roles: {
        admin: "Admin Ejecutivo",
        waiter: "Servicio Salón",
        cashier: "Caja y Facturación",
        support: "Líder Sistemas",
        finance: "Auditor Finanzas",
        inventory: "Jefe de Stock"
      }
    },
    dashboard: {
      title: "Centro de Negocio",
      subtitle: "Inteligencia unificada para restaurantes de alto rendimiento.",
      totalValue: "Activos ERP",
      monthlySales: "Tráfico CRM",
      lowStock: "Alertas Stock",
      warehouses: "Nodos Operativos",
      lastMonth: "vs periodo anterior",
      safetyThreshold: "Niveles críticos",
      operational: "Puntaje LTV",
      salesVsInventory: "Análisis de ROI",
      recentMovements: "Log Operativo",
      aiInsights: "Análisis Estratégico Cero",
      viewAll: "Auditoría Total"
    },
    pos: {
      title: "Punto de Servicio",
      tables: "Mesas",
      cart: "Orden Estratégica",
      total: "Monto Neto",
      checkout: "Finalizar Servicio",
      print: "Mandar a Cocina",
      fiscal: "Doc. Fiscal",
      electronic: "Fact. Electrónica",
      emptyCart: "La orden está vacía",
      search: "Buscar plato...",
      categories: "Categorías",
      customerData: "Inteligencia de Cliente"
    },
    chat: {
      title: "Analista Estratégico Cero",
      welcome: "Sistemas activos. He sincronizado costos ERP y comportamiento CRM. ¿Iniciamos auditoría de ROI?",
      placeholder: "Pregunta sobre márgenes, LTV o eficiencia...",
      thinking: "Cero calculando márgenes...",
      suggested: "Acciones Prioritarias"
    },
    common: {
      search: "Buscar...",
      filter: "Filtros",
      export: "Bajar Excel",
      import: "Subir Excel",
      save: "Aplicar",
      cancel: "Abortar",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      newProduct: "Nuevo Sku/Plato",
      loading: "Sincronizando Núcleo Híbrido...",
      stayConnected: "Sesión Persistente"
    }
  }
};
