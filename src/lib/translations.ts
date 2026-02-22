
export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Aurora Kitchen",
      pos: "Service & POS",
      menu: "Menu Management",
      products: "Supplies & Menu",
      orders: "Active Orders",
      invoices: "Billing",
      reports: "Sales Reports",
      settings: "Settings",
      users: "Staff Management",
      profile: "My Profile",
      logout: "Logout",
      management: "Restaurant Ops",
      philosophy: "System Philosophy"
    },
    login: {
      title: "Welcome to Aurora",
      subtitle: "Intelligent Restaurant Assistant powered by Cero. Sign in with Google.",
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
      title: "Aurora Kitchen",
      subtitle: "Intelligent overview of your restaurant's health.",
      totalValue: "Inventory Value",
      monthlySales: "Monthly Covers",
      lowStock: "Kitchen Alerts",
      warehouses: "Active Nodes",
      lastMonth: "vs last month",
      safetyThreshold: "Low ingredients",
      operational: "Operational Tables",
      salesVsInventory: "Menu Performance",
      recentMovements: "Live Service Feed",
      aiInsights: "Cero's Kitchen Insights",
      viewAll: "View full log"
    },
    pos: {
      title: "New Order",
      tables: "Tables",
      cart: "Current Comanda",
      total: "Total Due",
      checkout: "Finalize & Bill",
      print: "Print to Kitchen",
      fiscal: "Fiscal Invoice",
      electronic: "Electronic Invoice",
      emptyCart: "The comanda is empty",
      search: "Search dishes...",
      categories: "Menu Sections"
    },
    chat: {
      title: "Cero Kitchen Assistant",
      welcome: "Chef Cero here! I've analyzed today's covers and stock. Ready to optimize your menu?",
      placeholder: "Ask Cero about recipes, stock, or sales...",
      thinking: "Cero is calculating margins...",
      suggested: "Suggested Actions"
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
      loading: "Syncing Kitchen..."
    }
  },
  es: {
    nav: {
      dashboard: "Aurora Kitchen",
      pos: "Servicio y POS",
      menu: "Gestión de Menú",
      products: "Insumos y Platos",
      orders: "Comandas Activas",
      invoices: "Facturación",
      reports: "Reportes",
      settings: "Configuración",
      users: "Gestión de Personal",
      profile: "Mi Perfil",
      logout: "Cerrar Sesión",
      management: "Ops. Restaurante",
      philosophy: "Filosofía"
    },
    login: {
      title: "Bienvenido a Aurora",
      subtitle: "Asistente Inteligente para Restaurantes impulsado por Cero. Accede con Google.",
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
      title: "Aurora Kitchen",
      subtitle: "Vista inteligente del estado de tu restaurante.",
      totalValue: "Valor Insumos",
      monthlySales: "Comensales Mes",
      lowStock: "Alertas Cocina",
      warehouses: "Nodos Activos",
      lastMonth: "vs mes anterior",
      safetyThreshold: "Ingredientes bajos",
      operational: "Mesas operativas",
      salesVsInventory: "Rendimiento Menú",
      recentMovements: "Servicio en Vivo",
      aiInsights: "Insights de Cero",
      viewAll: "Ver registro completo"
    },
    pos: {
      title: "Nueva Comanda",
      tables: "Mesas",
      cart: "Comanda Actual",
      total: "Total a Pagar",
      checkout: "Finalizar y Facturar",
      print: "Imprimir a Cocina",
      fiscal: "Factura Fiscal",
      electronic: "Factura Electrónica",
      emptyCart: "La comanda está vacía",
      search: "Buscar platos...",
      categories: "Secciones Menú"
    },
    chat: {
      title: "Asistente Cero",
      welcome: "¡Oído cocina! Soy Cero. He analizado las comandas y stock de hoy. ¿Revisamos el costo de los platos?",
      placeholder: "Pregúntale a Cero sobre mermas, stock o ventas...",
      thinking: "Cero analizando márgenes...",
      suggested: "Sugerencias"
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
      loading: "Sincronizando Cocina..."
    }
  }
};
