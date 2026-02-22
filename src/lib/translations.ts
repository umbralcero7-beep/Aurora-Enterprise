
export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Aurora Kitchen",
      pos: "Service & POS",
      menu: "Menu Management",
      products: "Supplies & ERP",
      orders: "Active Orders",
      invoices: "Billing & CRM",
      reports: "Business Intelligence",
      settings: "Settings",
      users: "Staff Management",
      profile: "My Profile",
      logout: "Logout",
      management: "Restaurant Ops",
      philosophy: "System Philosophy"
    },
    login: {
      title: "Welcome to Aurora",
      subtitle: "Intelligent ERP+CRM Assistant powered by Cero. Sign in with Google.",
      button: "Sign In with Google",
      error: "Access denied or account not authorized."
    },
    profile: {
      title: "My Profile",
      subtitle: "Personal information and assigned role."
    },
    users: {
      title: "Staff Management",
      subtitle: "Authorize Gmail accounts for waiters, cashiers, and chefs.",
      newUser: "Authorize Gmail",
      roles: {
        admin: "Manager / Owner",
        waiter: "Waiter / Service",
        cashier: "Cashier / Admin",
        support: "Technical Support",
        finance: "Finance / Accounting",
        inventory: "Kitchen Manager"
      }
    },
    dashboard: {
      title: "Aurora Kitchen Hub",
      subtitle: "Unified ERP & CRM intelligence for your restaurant.",
      totalValue: "Inventory Value",
      monthlySales: "Monthly Covers",
      lowStock: "Critical Supplies",
      warehouses: "Active Nodes",
      lastMonth: "vs last month",
      safetyThreshold: "Low ingredients",
      operational: "Customer Loyalty",
      salesVsInventory: "Menu Engineering",
      recentMovements: "Live ERP Feed",
      aiInsights: "Cero's Business Analysis",
      viewAll: "View full log"
    },
    pos: {
      title: "New Comanda",
      tables: "Tables",
      cart: "Current Order",
      total: "Total Due",
      checkout: "Finalize & CRM",
      print: "Print to Kitchen",
      fiscal: "Fiscal Invoice",
      electronic: "Electronic Invoice",
      emptyCart: "The comanda is empty",
      search: "Search dishes...",
      categories: "Menu Sections",
      customerData: "Customer Info (CRM)"
    },
    chat: {
      title: "Cero Hybrid Assistant",
      welcome: "Chef Cero here! I've analyzed your ERP stock and CRM loyalty data. How can I help you optimize today?",
      placeholder: "Ask Cero about margins, customers, or stock...",
      thinking: "Cero is calculating ROI...",
      suggested: "Strategic Actions"
    },
    common: {
      search: "Search...",
      filter: "Filters",
      export: "Export Excel",
      import: "Import Excel",
      save: "Save",
      cancel: "Cancel",
      language: "Language",
      english: "English",
      spanish: "Spanish",
      newProduct: "New Dish/Item",
      loading: "Syncing Hybrid Core..."
    }
  },
  es: {
    nav: {
      dashboard: "Aurora Kitchen",
      pos: "Servicio y POS",
      menu: "Gestión de Menú",
      products: "Insumos y ERP",
      orders: "Comandas Activas",
      invoices: "Facturación y CRM",
      reports: "Inteligencia de Negocios",
      settings: "Configuración",
      users: "Gestión de Personal",
      profile: "Mi Perfil",
      logout: "Cerrar Sesión",
      management: "Ops. Restaurante",
      philosophy: "Filosofía"
    },
    login: {
      title: "Bienvenido a Aurora",
      subtitle: "Asistente Inteligente ERP+CRM impulsado por Cero. Accede con Google.",
      button: "Continuar con Google",
      error: "Acceso denegado o cuenta no autorizada."
    },
    profile: {
      title: "Mi Perfil",
      subtitle: "Información personal y rol asignado."
    },
    users: {
      title: "Gestión de Personal",
      subtitle: "Autoriza correos de Gmail para meseros, cajeros y chefs.",
      newUser: "Autorizar Gmail",
      roles: {
        admin: "Gerente / Dueño",
        waiter: "Mesero / Atención",
        cashier: "Cajero / Facturación",
        support: "Soporte Técnico",
        finance: "Finanzas / Contabilidad",
        inventory: "Jefe de Cocina"
      }
    },
    dashboard: {
      title: "Aurora Kitchen Hub",
      subtitle: "Inteligencia unificada ERP y CRM para tu restaurante.",
      totalValue: "Valor Insumos",
      monthlySales: "Comensales Mes",
      lowStock: "Suministros Críticos",
      warehouses: "Nodos Activos",
      lastMonth: "vs mes anterior",
      safetyThreshold: "Ingredientes bajos",
      operational: "Fidelización CRM",
      salesVsInventory: "Ingeniería de Menú",
      recentMovements: "Flujo ERP en Vivo",
      aiInsights: "Análisis de Cero",
      viewAll: "Ver registro completo"
    },
    pos: {
      title: "Nueva Comanda",
      tables: "Mesas",
      cart: "Comanda Actual",
      total: "Total a Pagar",
      checkout: "Finalizar y CRM",
      print: "Imprimir a Cocina",
      fiscal: "Factura Fiscal",
      electronic: "Factura Electrónica",
      emptyCart: "La comanda está vacía",
      search: "Buscar platos...",
      categories: "Secciones Menú",
      customerData: "Datos del Cliente (CRM)"
    },
    chat: {
      title: "Asistente Híbrido Cero",
      welcome: "¡Oído cocina! Soy Cero. He analizado tus costos de ERP y lealtad de CRM. ¿Revisamos la rentabilidad por cliente?",
      placeholder: "Pregúntale a Cero sobre márgenes, clientes o stock...",
      thinking: "Cero analizando ROI...",
      suggested: "Acciones Estratégicas"
    },
    common: {
      search: "Buscar...",
      filter: "Filtros",
      export: "Exportar Excel",
      import: "Importar Excel",
      save: "Guardar",
      cancel: "Cancelar",
      language: "Idioma",
      english: "Inglés",
      spanish: "Español",
      newProduct: "Nuevo Plato/Ítem",
      loading: "Sincronizando Núcleo Híbrido..."
    }
  }
};
