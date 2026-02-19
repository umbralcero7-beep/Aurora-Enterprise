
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
      users: "User Management",
      profile: "My Profile",
      logout: "Logout",
      management: "Restaurant OPS",
      philosophy: "System Philosophy"
    },
    login: {
      title: "Welcome to Aurora POS",
      subtitle: "Access using your Google Account.",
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
      newProduct: "New Item",
      loading: "Syncing profile..."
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
      users: "Gestión de Personal",
      profile: "Mi Perfil",
      logout: "Cerrar Sesión",
      management: "Operaciones",
      philosophy: "Filosofía"
    },
    login: {
      title: "Bienvenido a Aurora POS",
      subtitle: "Accede usando tu cuenta de Google.",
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
      title: "Control de Operaciones",
      subtitle: "Vista en tiempo real del estado de tu restaurante.",
      totalValue: "Inventario",
      monthlySales: "Ventas Mes",
      lowStock: "Alertas",
      warehouses: "Sedes Activas",
      lastMonth: "vs mes anterior",
      safetyThreshold: "Bajo límite",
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
    chat: {
      title: "Analista Aurora",
      welcome: "¡Hola! Soy Aurora AI. ¿Cómo puedo ayudarte hoy?",
      placeholder: "Pregunta sobre tu inventario...",
      thinking: "Analizando...",
      suggested: "Sugerencias"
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
      newProduct: "Nuevo Ítem",
      loading: "Sincronizando perfil..."
    }
  }
};
