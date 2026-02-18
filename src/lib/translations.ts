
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
      subtitle: "Enter your username and password provided by your manager.",
      username: "Username",
      password: "Password",
      button: "Sign In",
      error: "Invalid username or password."
    },
    profile: {
      title: "My Profile",
      subtitle: "Manage your personal information and access key.",
      changePassword: "Change Password",
      currentPassword: "Current Password",
      newPassword: "New Password",
      confirmPassword: "Confirm New Password",
      updateButton: "Update Password",
      success: "Password updated successfully.",
      error: "Could not update password. You may need to log in again.",
      mismatch: "Passwords do not match."
    },
    users: {
      title: "Employee Management",
      subtitle: "Create and manage system access for your staff.",
      newUser: "Add Employee",
      username: "Username",
      password: "Password / Key",
      role: "Role",
      reportEmail: "Reporting Email",
      create: "Create User",
      save: "Save Changes",
      delete: "Remove Access",
      emailHint: "Used only for AI reports and audits.",
      passwordHint: "The employee will use this key for login.",
      roles: {
        admin: "Administrator / Manager",
        waiter: "Waiter / Service",
        cashier: "Cashier / Billing",
        support: "Technical Support",
        finance: "Finance / Accounting",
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
      loading: "Loading profile..."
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
      users: "Gestión de Usuarios",
      profile: "Mi Perfil",
      logout: "Cerrar Sesión",
      management: "Operaciones",
      philosophy: "Filosofía"
    },
    login: {
      title: "Bienvenido a Aurora POS",
      subtitle: "Ingresa tu usuario y contraseña proporcionados por gerencia.",
      username: "Nombre de Usuario",
      password: "Contraseña / Clave",
      button: "Iniciar Sesión",
      error: "Usuario o contraseña incorrectos."
    },
    profile: {
      title: "Mi Perfil",
      subtitle: "Gestiona tu información personal y clave de acceso.",
      changePassword: "Cambiar Contraseña",
      currentPassword: "Contraseña Actual",
      newPassword: "Nueva Contraseña",
      confirmPassword: "Confirmar Nueva Contraseña",
      updateButton: "Actualizar Contraseña",
      success: "Contraseña actualizada con éxito.",
      error: "No se pudo actualizar la contraseña. Es posible que debas iniciar sesión de nuevo.",
      mismatch: "Las contraseñas no coinciden."
    },
    users: {
      title: "Gestión de Empleados",
      subtitle: "Crea y administra los accesos del personal al sistema.",
      newUser: "Agregar Empleado",
      username: "Nombre de Usuario",
      password: "Clave de Acceso",
      role: "Rol",
      reportEmail: "Email de Reportes",
      create: "Crear Usuario",
      save: "Guardar Cambios",
      delete: "Eliminar Acceso",
      emailHint: "Usado solo para reportes y auditorías de IA.",
      passwordHint: "El empleado usará esta clave para entrar.",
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
      loading: "Cargando..."
    }
  }
};
