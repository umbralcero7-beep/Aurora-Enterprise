
export type Language = 'en' | 'es';

export const translations = {
  en: {
    nav: {
      dashboard: "Dashboard",
      pos: "Point of Sale (POS)",
      menu: "Menu Management",
      products: "Inventory",
      orders: "Active Orders",
      invoices: "Invoicing",
      reports: "Sales Reports",
      settings: "Settings",
      users: "User Management",
      profile: "My Profile",
      logout: "Logout",
      management: "Operations",
      philosophy: "System Philosophy"
    },
    login: {
      title: "Welcome to Aurora",
      subtitle: "Powered by Cero AI. Access with your Google Account.",
      button: "Sign In with Google",
      error: "Access denied or account not authorized."
    },
    profile: {
      title: "My Profile",
      subtitle: "Personal information and system role."
    },
    users: {
      title: "Staff Management",
      subtitle: "Authorize Gmail accounts and assign roles.",
      newUser: "Authorize Email",
      roles: {
        admin: "Administrator",
        waiter: "Waiter",
        cashier: "Cashier",
        support: "Technical Support",
        finance: "Finance",
        inventory: "Inventory Manager"
      }
    },
    dashboard: {
      title: "Aurora Home",
      subtitle: "Intelligent overview of your business health.",
      totalValue: "Inventory Value",
      monthlySales: "Monthly Transactions",
      lowStock: "Alerts",
      warehouses: "Active Nodes",
      lastMonth: "vs last month",
      safetyThreshold: "Below safety limit",
      operational: "Operational Nodes",
      salesVsInventory: "Performance Trends",
      recentMovements: "Live Feed",
      aiInsights: "Cero's Insights",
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
    chat: {
      title: "Cero AI Assistant",
      welcome: "Hello! I am Cero. I've analyzed your Excel logs. How can I help you today?",
      placeholder: "Ask Cero about your business...",
      thinking: "Cero is thinking...",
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
      newProduct: "New Item",
      loading: "Syncing..."
    }
  },
  es: {
    nav: {
      dashboard: "Aurora Home",
      pos: "Punto de Venta (POS)",
      menu: "Gestión de Menú",
      products: "Inventario",
      orders: "Pedidos Activos",
      invoices: "Facturación",
      reports: "Reportes",
      settings: "Configuración",
      users: "Gestión de Personal",
      profile: "Mi Perfil",
      logout: "Cerrar Sesión",
      management: "Operaciones",
      philosophy: "Filosofía"
    },
    login: {
      title: "Bienvenido a Aurora",
      subtitle: "Impulsado por IA Cero. Accede con tu cuenta de Google.",
      button: "Continuar con Google",
      error: "Acceso denegado o cuenta no autorizada."
    },
    profile: {
      title: "Mi Perfil",
      subtitle: "Información personal y rol asignado."
    },
    users: {
      title: "Gestión de Personal",
      subtitle: "Autoriza correos de Gmail y asigna roles de acceso.",
      newUser: "Autorizar Gmail",
      roles: {
        admin: "Administrador / Gerente",
        waiter: "Mesero / Atención",
        cashier: "Cajero / Facturación",
        support: "Soporte Técnico",
        finance: "Finanzas / Contabilidad",
        inventory: "Gestor de Inventario"
      }
    },
    dashboard: {
      title: "Aurora Home",
      subtitle: "Vista inteligente del estado de tu negocio.",
      totalValue: "Valor Inventario",
      monthlySales: "Ventas Mes",
      lowStock: "Alertas",
      warehouses: "Nodos Activos",
      lastMonth: "vs mes anterior",
      safetyThreshold: "Bajo límite",
      operational: "Nodos operativos",
      salesVsInventory: "Tendencias",
      recentMovements: "Actividad en Vivo",
      aiInsights: "Insights de Cero",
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
    chat: {
      title: "Asistente Cero",
      welcome: "¡Hola! Soy Cero. He analizado tus Excels de hoy. ¿En qué puedo ayudarte?",
      placeholder: "Pregúntale a Cero...",
      thinking: "Cero está analizando...",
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
      newProduct: "Nuevo Ítem",
      loading: "Sincronizando..."
    }
  }
};
