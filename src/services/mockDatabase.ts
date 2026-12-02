/**
 * In-browser Standalone Database & Fallback Engine
 * Enables 100% full-functionality when hosted as a static site on GitHub Pages (honglystore.github.io)
 * or when the backend server is unreachable.
 */

const STORAGE_KEY = 'hongly_store_offline_db_v2';

// UTF-8 safe base64 helpers (prevents DOMException on Khmer Unicode characters)
function utf8ToBase64(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch {
    return btoa(unescape(encodeURIComponent(str)));
  }
}

function base64ToUtf8(b64: string): string {
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return decodeURIComponent(escape(atob(b64)));
  }
}

export interface StandaloneState {
  users: any[];
  roles: any[];
  permissions: any[];
  categories: any[];
  products: any[];
  stockMovements: any[];
  customers: any[];
  suppliers: any[];
  purchases: any[];
  orders: any[];
  expenses: any[];
  notifications: any[];
  settings: any;
  activityLogs: any[];
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

const initialSeed: StandaloneState = {
  users: [
    {
      id: 'usr_superadmin',
      name: 'Hong Ly (ម្ចាស់ហាង)',
      email: 'admin@honglystore.com',
      role: 'Super Admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80',
      phone: '+855 12 888 999',
      status: 'active',
      createdAt: '2026-01-01T00:00:00Z',
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'usr_admin',
      name: 'Dara Meas (រដ្ឋបាល)',
      email: 'dara@honglystore.com',
      role: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80',
      phone: '+855 11 222 333',
      status: 'active',
      createdAt: '2026-01-03T00:00:00Z',
      lastLoginAt: daysAgoIso(1),
    },
    {
      id: 'usr_manager',
      name: 'Sokha Chan (អ្នកគ្រប់គ្រង)',
      email: 'manager@honglystore.com',
      role: 'Manager',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
      phone: '+855 17 555 123',
      status: 'active',
      createdAt: '2026-01-05T00:00:00Z',
      lastLoginAt: daysAgoIso(1),
    },
    {
      id: 'usr_cashier',
      name: 'Bopha Vorn (អ្នកគិតលុយ)',
      email: 'cashier@honglystore.com',
      role: 'Cashier',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
      phone: '+855 98 444 321',
      status: 'active',
      createdAt: '2026-01-15T00:00:00Z',
      lastLoginAt: new Date().toISOString(),
    },
    {
      id: 'usr_inventory',
      name: 'Vannak Keo (បុគ្គលិកឃ្លាំង)',
      email: 'inventory@honglystore.com',
      role: 'Inventory Staff',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80',
      phone: '+855 96 777 888',
      status: 'active',
      createdAt: '2026-01-20T00:00:00Z',
      lastLoginAt: daysAgoIso(2),
    },
  ],
  permissions: [
    { id: 'perm_1', code: 'dashboard.view', module: 'Dashboard', action: 'View', description: 'View analytics & KPIs' },
    { id: 'perm_2', code: 'pos.access', module: 'POS', action: 'Access', description: 'Use POS terminal & checkout' },
    { id: 'perm_3', code: 'products.view', module: 'Products', action: 'View', description: 'View product catalog & categories' },
    { id: 'perm_4', code: 'products.manage', module: 'Products', action: 'Manage', description: 'Create, edit & delete products' },
    { id: 'perm_5', code: 'categories.manage', module: 'Categories', action: 'Manage', description: 'Manage product categories' },
    { id: 'perm_6', code: 'inventory.view', module: 'Inventory', action: 'View', description: 'View inventory & stock history' },
    { id: 'perm_7', code: 'inventory.adjust', module: 'Inventory', action: 'Adjust', description: 'Adjust stock quantities' },
    { id: 'perm_8', code: 'orders.view', module: 'Orders', action: 'View', description: 'View orders & print invoices' },
    { id: 'perm_9', code: 'orders.manage', module: 'Orders', action: 'Manage', description: 'Cancel or update order statuses' },
    { id: 'perm_10', code: 'customers.manage', module: 'Customers', action: 'Manage', description: 'Manage customers & loyalty' },
    { id: 'perm_11', code: 'suppliers.manage', module: 'Suppliers', action: 'Manage', description: 'Manage store suppliers' },
    { id: 'perm_12', code: 'purchases.manage', module: 'Purchases', action: 'Manage', description: 'Create & receive purchase orders' },
    { id: 'perm_13', code: 'expenses.manage', module: 'Expenses', action: 'Manage', description: 'Record & manage expenses' },
    { id: 'perm_14', code: 'reports.view', module: 'Reports', action: 'View', description: 'View financial & P&L reports' },
    { id: 'perm_15', code: 'users.manage', module: 'Users', action: 'Manage', description: 'Manage staff & roles' },
    { id: 'perm_16', code: 'settings.manage', module: 'Settings', action: 'Manage', description: 'Configure store settings' },
  ],
  roles: [
    {
      id: 'role_superadmin',
      name: 'Super Admin',
      description: 'Full unrestricted access across all modules and system settings',
      permissions: [
        'dashboard.view', 'pos.access', 'products.view', 'products.manage',
        'categories.manage', 'inventory.view', 'inventory.adjust',
        'orders.view', 'orders.manage', 'customers.manage', 'suppliers.manage',
        'purchases.manage', 'expenses.manage', 'reports.view', 'users.manage', 'settings.manage',
      ],
    },
    {
      id: 'role_admin',
      name: 'Admin',
      description: 'Store administration, staff management, and financial oversight',
      permissions: [
        'dashboard.view', 'pos.access', 'products.view', 'products.manage',
        'categories.manage', 'inventory.view', 'inventory.adjust',
        'orders.view', 'orders.manage', 'customers.manage', 'suppliers.manage',
        'purchases.manage', 'expenses.manage', 'reports.view', 'users.manage',
      ],
    },
    {
      id: 'role_manager',
      name: 'Manager',
      description: 'Daily store operations, inventory intake, and reporting',
      permissions: [
        'dashboard.view', 'pos.access', 'products.view', 'products.manage',
        'categories.manage', 'inventory.view', 'inventory.adjust',
        'orders.view', 'orders.manage', 'customers.manage', 'suppliers.manage',
        'purchases.manage', 'expenses.manage', 'reports.view',
      ],
    },
    {
      id: 'role_cashier',
      name: 'Cashier',
      description: 'POS checkout, receipt printing, and customer lookup',
      permissions: ['dashboard.view', 'pos.access', 'products.view', 'orders.view', 'customers.manage'],
    },
    {
      id: 'role_inventory',
      name: 'Inventory Staff',
      description: 'Stock monitoring, adjustments, and supplier purchase receiving',
      permissions: ['dashboard.view', 'products.view', 'inventory.view', 'inventory.adjust', 'suppliers.manage', 'purchases.manage'],
    },
  ],
  categories: [
    {
      id: 'cat_incense_candles',
      name: 'ទៀន និង ធូប (Candles & Incense)',
      description: 'ទៀនវស្សា ទៀនផ្កាឈូក ទៀនកន្ទ្រង និងធូបក្រអូបគ្រប់ប្រភេទ',
      imageUrl: 'https://images.unsplash.com/photo-1608755728617-aefab37d2edd?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'cat_monk_offerings',
      name: 'ត្រៃចីវរ និង សង្ឃភណ្ឌ (Monk Robes & Offerings)',
      description: 'ឈុតត្រៃចីវរ ថង់យាម ផ្តិល ស្លាបព្រា កែវទឹក និងគ្រឿងសង្ឃទាន',
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'cat_worship',
      name: 'គ្រឿងសក្ការៈបូជា (Worship & Altar Items)',
      description: 'ជើងធូប ផ្តិលទឹកមន្ត ប៉ាន់ទឹកតែ ថាស និងផ្កាឈូកថ្វាយព្រះ',
      imageUrl: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'cat_ceremony_garlands',
      name: 'ផ្កា និង កម្រងផ្កា (Ceremonial Flowers)',
      description: 'កម្រងផ្កាម្លិះ ផ្កាឈូកស្រស់ ស្លាធម៌ និងម្លូស្លា',
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'cat_silverware',
      name: 'ផ្តិល និង ថាសប្រាក់ (Silverware & Trays)',
      description: 'ថាសប្រាក់ក្បាច់បុរាណ ផ្តិលប្រាក់ ជើងពាន និងកែវទឹកមន្ត',
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'cat_funeral_rites',
      name: 'គ្រឿងរណ្តាប់បុណ្យសព (Funeral Rites Essentials)',
      description: 'ក្រណាត់ស ទៀនធំ ធូបប្រអប់ធំ និងគ្រឿងបរិក្ខារបុណ្យសព',
      imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80',
      createdAt: '2026-01-10T08:00:00Z',
    },
  ],
  products: [
    {
      id: 'prod_1',
      name: 'ធូបក្រអូបពិសេសផ្កាម្លិះ (Premium Jasmine Incense)',
      sku: 'HL-THOOP-JASMINE',
      barcode: '885100100001',
      categoryId: 'cat_incense_candles',
      categoryName: 'ទៀន និង ធូប (Candles & Incense)',
      brand: 'ហុងលី',
      purchasePrice: 1.5,
      sellingPrice: 3.0,
      stockQuantity: 120,
      minStockAlert: 20,
      description: 'ធូបក្រអូបគុណភាពខ្ពស់ ផ្សែងតិច ក្លិនក្រអូបផ្កាម្លិះស្រទន់ សម្រាប់ថ្វាយព្រះ និងកម្មវិធីបុណ្យ។',
      status: 'in_stock',
      imageUrl: 'https://images.unsplash.com/photo-1608755728617-aefab37d2edd?w=500&q=80',
      createdAt: '2026-01-15T10:00:00Z',
      updatedAt: daysAgoIso(2),
    },
    {
      id: 'prod_2',
      name: 'ទៀនផ្កាឈូកពណ៌លឿង (Lotus Flower Candles)',
      sku: 'HL-TIEN-LOTUS-YEL',
      barcode: '885100100002',
      categoryId: 'cat_incense_candles',
      categoryName: 'ទៀន និង ធូប (Candles & Incense)',
      brand: 'ហុងលី',
      purchasePrice: 2.2,
      sellingPrice: 4.5,
      stockQuantity: 4,
      minStockAlert: 10,
      description: 'ទៀនរាងផ្កាឈូកពណ៌លឿងប្រណិត រលាយយឺត អណ្តាតភ្លើងភ្លឺថ្លា មិនហុយ។',
      status: 'low_stock',
      imageUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=500&q=80',
      createdAt: '2026-01-15T10:00:00Z',
      updatedAt: daysAgoIso(1),
    },
    {
      id: 'prod_3',
      name: 'ឈុតត្រៃចីវរព្រះសង្ឃថ្នាក់លេខ១ (Monk Trai Chivor Premium)',
      sku: 'HL-ROBE-CHIVOR-01',
      barcode: '885100100003',
      categoryId: 'cat_monk_offerings',
      categoryName: 'ត្រៃចីវរ និង សង្ឃភណ្ឌ (Monk Robes & Offerings)',
      brand: 'វត្តភ្នំ',
      purchasePrice: 25.0,
      sellingPrice: 38.0,
      stockQuantity: 28,
      minStockAlert: 5,
      description: 'សាច់ក្រណាត់មាសស្អាត ត្រជាក់ស្រួលពាក់ ស្របតាមវិន័យព្រះពុទ្ធសាសនា ១០០%។',
      status: 'in_stock',
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&q=80',
      createdAt: '2026-01-18T09:15:00Z',
      updatedAt: daysAgoIso(3),
    },
    {
      id: 'prod_4',
      name: 'ផ្តិលទឹកមន្តស្ពាន់បុរាណ (Traditional Silvered Holy Vessel)',
      sku: 'HL-VESSEL-SILVER-01',
      barcode: '885100100004',
      categoryId: 'cat_silverware',
      categoryName: 'ផ្តិល និង ថាសប្រាក់ (Silverware & Trays)',
      brand: 'ជាងខ្មែរ',
      purchasePrice: 15.0,
      sellingPrice: 26.0,
      stockQuantity: 15,
      minStockAlert: 4,
      description: 'ផ្តិលទឹកមន្តក្បាច់រចនាខ្មែរបុរាណ សម្រាប់ពិធីសូត្រមន្ត ប្រោះព្រំសិរីសួស្តី។',
      status: 'in_stock',
      imageUrl: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=500&q=80',
      createdAt: '2026-01-20T14:00:00Z',
      updatedAt: daysAgoIso(4),
    },
    {
      id: 'prod_5',
      name: 'ឈុតទៀនវស្សាគូធំ (Pair of Large Vassa Candles)',
      sku: 'HL-TIEN-VASSA-BIG',
      barcode: '885100100005',
      categoryId: 'cat_incense_candles',
      categoryName: 'ទៀន និង ធូប (Candles & Incense)',
      brand: 'ហុងលី',
      purchasePrice: 32.0,
      sellingPrice: 48.0,
      stockQuantity: 12,
      minStockAlert: 3,
      description: 'ទៀនវស្សាគូធំឆ្លាក់ក្បាច់នាគ ភ្លឺបានយូររាប់សប្តាហ៍ សម្រាប់ប្រគេនព្រះសង្ឃក្នុងរដូវចូលវស្សា។',
      status: 'in_stock',
      imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80',
      createdAt: '2026-02-01T11:00:00Z',
      updatedAt: daysAgoIso(2),
    },
    {
      id: 'prod_6',
      name: 'ស្លាធម៌ និង ម្លូស្លាថ្វាយព្រះ (Traditional Betel Altar Set)',
      sku: 'HL-SLA-THOR-SET',
      barcode: '885100100006',
      categoryId: 'cat_worship',
      categoryName: 'គ្រឿងសក្ការៈបូជា (Worship & Altar Items)',
      brand: 'ហុងលី',
      purchasePrice: 3.5,
      sellingPrice: 7.0,
      stockQuantity: 40,
      minStockAlert: 8,
      description: 'ឈុតស្លាធម៌ដូង ឬចេក តុបតែងជាមួយស្លឹកម្លូ និងស្លាស្រស់ស្អាត សម្រាប់រៀបដង្វាយ។',
      status: 'in_stock',
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&q=80',
      createdAt: '2026-02-05T12:00:00Z',
      updatedAt: daysAgoIso(1),
    },
  ],
  stockMovements: [
    {
      id: 'mov_1',
      productId: 'prod_1',
      productName: 'ធូបក្រអូបពិសេសផ្កាម្លិះ (Premium Jasmine Incense)',
      type: 'in',
      quantity: 150,
      previousStock: 0,
      newStock: 150,
      reason: 'ទិញចូលស្តុកដើមគ្រា',
      userId: 'usr_superadmin',
      userName: 'Hong Ly (ម្ចាស់ហាង)',
      date: daysAgoIso(5),
    },
    {
      id: 'mov_2',
      productId: 'prod_2',
      productName: 'ទៀនផ្កាឈូកពណ៌លឿង (Lotus Flower Candles)',
      type: 'out',
      quantity: 6,
      previousStock: 10,
      newStock: 4,
      reason: 'លក់ចេញតាម POS',
      userId: 'usr_cashier',
      userName: 'Bopha Vorn (អ្នកគិតលុយ)',
      date: daysAgoIso(1),
    },
  ],
  customers: [
    {
      id: 'cust_1',
      name: 'លោកជំទាវ សុខ គន្ធា',
      phone: '012 345 678',
      email: 'kunthea.sok@gmail.com',
      address: 'ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ',
      totalSpending: 450.0,
      loyaltyPoints: 450,
      membershipLevel: 'Gold',
      createdAt: '2026-02-01T08:00:00Z',
    },
    {
      id: 'cust_2',
      name: 'អាចារ្យ ម៉ៅ វិបុល',
      phone: '017 999 888',
      email: 'vibol.mao@gmail.com',
      address: 'ខណ្ឌទួលគោក រាជធានីភ្នំពេញ',
      totalSpending: 280.0,
      loyaltyPoints: 280,
      membershipLevel: 'Silver',
      createdAt: '2026-02-10T09:30:00Z',
    },
    {
      id: 'cust_3',
      name: 'អ្នកស្រី ចាន់ ម៉ាលី',
      phone: '092 112 233',
      email: 'maly.chan@gmail.com',
      address: 'ខណ្ឌសែនសុខ រាជធានីភ្នំពេញ',
      totalSpending: 120.0,
      loyaltyPoints: 120,
      membershipLevel: 'Bronze',
      createdAt: '2026-03-05T10:15:00Z',
    },
  ],
  suppliers: [
    {
      id: 'sup_1',
      name: 'សិប្បកម្មទៀនធូបកម្ពុជា',
      contactPerson: 'លោក ហេង',
      phone: '023 888 111',
      email: 'cambodia.candles@supplier.com',
      address: 'ផ្លូវជាតិលេខ២ រាជធានីភ្នំពេញ',
      outstandingBalance: 120.0,
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'sup_2',
      name: 'រោងជាងតម្បាញត្រៃចីវរបុរាណ',
      contactPerson: 'អ្នកស្រី សុផល',
      phone: '012 777 666',
      email: 'traditional.robes@supplier.com',
      address: 'ស្រុកកោះសូទិន ខេត្តកំពង់ចាម',
      outstandingBalance: 0,
      createdAt: '2026-01-12T08:00:00Z',
    },
  ],
  purchases: [
    {
      id: 'po_1',
      purchaseNumber: 'PO-2026-001',
      supplierId: 'sup_1',
      supplierName: 'សិប្បកម្មទៀនធូបកម្ពុជា',
      items: [
        {
          productId: 'prod_1',
          productName: 'ធូបក្រអូបពិសេសផ្កាម្លិះ (Premium Jasmine Incense)',
          sku: 'HL-THOOP-JASMINE',
          quantity: 100,
          purchasePrice: 1.5,
          totalCost: 150.0,
        },
      ],
      totalCost: 150.0,
      paymentStatus: 'paid',
      status: 'received',
      date: daysAgoIso(6),
      receivedDate: daysAgoIso(5),
    },
  ],
  orders: [
    {
      id: 'ord_1',
      orderNumber: 'HL-INV-001',
      customerId: 'cust_1',
      customerName: 'លោកជំទាវ សុខ គន្ធា',
      items: [
        {
          productId: 'prod_3',
          productName: 'ឈុតត្រៃចីវរព្រះសង្ឃថ្នាក់លេខ១ (Monk Trai Chivor Premium)',
          sku: 'HL-ROBE-CHIVOR-01',
          quantity: 2,
          unitPrice: 38.0,
          subtotal: 76.0,
          discount: 0,
          total: 76.0,
        },
        {
          productId: 'prod_1',
          productName: 'ធូបក្រអូបពិសេសផ្កាម្លិះ (Premium Jasmine Incense)',
          sku: 'HL-THOOP-JASMINE',
          quantity: 4,
          unitPrice: 3.0,
          subtotal: 12.0,
          discount: 0,
          total: 12.0,
        },
      ],
      subtotal: 88.0,
      discount: 0,
      tax: 0,
      grandTotal: 88.0,
      paymentMethod: 'cash',
      paymentStatus: 'completed',
      status: 'completed',
      cashierId: 'usr_cashier',
      cashierName: 'Bopha Vorn (អ្នកគិតលុយ)',
      date: daysAgoIso(0),
      currency: 'USD',
      exchangeRate: 4100,
    },
    {
      id: 'ord_2',
      orderNumber: 'HL-INV-002',
      customerId: 'cust_2',
      customerName: 'អាចារ្យ ម៉ៅ វិបុល',
      items: [
        {
          productId: 'prod_5',
          productName: 'ឈុតទៀនវស្សាគូធំ (Pair of Large Vassa Candles)',
          sku: 'HL-TIEN-VASSA-BIG',
          quantity: 1,
          unitPrice: 48.0,
          subtotal: 48.0,
          discount: 0,
          total: 48.0,
        },
        {
          productId: 'prod_4',
          productName: 'ផ្តិលទឹកមន្តស្ពាន់បុរាណ (Traditional Silvered Holy Vessel)',
          sku: 'HL-VESSEL-SILVER-01',
          quantity: 1,
          unitPrice: 26.0,
          subtotal: 26.0,
          discount: 0,
          total: 26.0,
        },
      ],
      subtotal: 74.0,
      discount: 0,
      tax: 0,
      grandTotal: 74.0,
      paymentMethod: 'qr',
      paymentStatus: 'completed',
      status: 'completed',
      cashierId: 'usr_cashier',
      cashierName: 'Bopha Vorn (អ្នកគិតលុយ)',
      date: daysAgoIso(1),
      currency: 'USD',
      exchangeRate: 4100,
    },
    {
      id: 'ord_3',
      orderNumber: 'HL-INV-003',
      customerId: 'cust_3',
      customerName: 'អ្នកស្រី ចាន់ ម៉ាលី',
      items: [
        {
          productId: 'prod_2',
          productName: 'ទៀនផ្កាឈូកពណ៌លឿង (Lotus Flower Candles)',
          sku: 'HL-TIEN-LOTUS-YEL',
          quantity: 4,
          unitPrice: 4.5,
          subtotal: 18.0,
          discount: 0,
          total: 18.0,
        },
        {
          productId: 'prod_6',
          productName: 'ស្លាធម៌ និង ម្លូស្លាថ្វាយព្រះ (Traditional Betel Altar Set)',
          sku: 'HL-SLA-THOR-SET',
          quantity: 3,
          unitPrice: 7.0,
          subtotal: 21.0,
          discount: 0,
          total: 21.0,
        },
      ],
      subtotal: 39.0,
      discount: 0,
      tax: 0,
      grandTotal: 39.0,
      paymentMethod: 'cash',
      paymentStatus: 'completed',
      status: 'completed',
      cashierId: 'usr_superadmin',
      cashierName: 'Hong Ly (ម្ចាស់ហាង)',
      date: daysAgoIso(2),
      currency: 'USD',
      exchangeRate: 4100,
    },
  ],
  expenses: [
    {
      id: 'exp_1',
      category: 'Rent',
      description: 'ថ្លៃជួលតូបហាងលក់សម្ភារៈបុណ្យប្រចាំខែ',
      amount: 55.0,
      paymentMethod: 'cash',
      date: daysAgoIso(4),
      recordedBy: 'Hong Ly',
    },
    {
      id: 'exp_2',
      category: 'Utilities',
      description: 'វិក្កយបត្រអគ្គិសនីកម្ពុជា EDC',
      amount: 25.0,
      paymentMethod: 'bank_transfer',
      date: daysAgoIso(2),
      recordedBy: 'Hong Ly',
    },
  ],
  notifications: [
    {
      id: 'notif_1',
      title: 'ស្តុកទៀនផ្កាឈូកជិតអស់ (Low Stock)',
      message: 'ទៀនផ្កាឈូកពណ៌លឿង នៅសល់ត្រឹមតែ ៤ ដើមប៉ុណ្ណោះ។ សូមបញ្ជាទិញបន្ថែម!',
      type: 'low_stock',
      read: false,
      date: daysAgoIso(0),
      link: '/inventory',
    },
    {
      id: 'notif_2',
      title: 'ការលក់ថ្មីតាម POS',
      message: 'ការកុម្ម៉ង់ HL-INV-001 ($88.00) ត្រូវបានទូទាត់ជោគជ័យ។',
      type: 'order',
      read: true,
      date: daysAgoIso(0),
      link: '/orders',
    },
  ],
  settings: {
    storeName: 'ហុងលី​ លក់សម្ភារៈ​បុណ្យ',
    storeTagline: 'សម្ភារៈបុណ្យទានគ្រប់ប្រភេទ ទៀន ធូប ផ្កាឈូក ត្រៃចីវរ និងសង្ឃភណ្ឌ',
    logoUrl: 'https://images.unsplash.com/photo-1608755728617-aefab37d2edd?w=100&q=80',
    address: 'ផ្ទះលេខ ១២A ផ្លូវលេខ ៦៨ រាជធានីភ្នំពេញ (ជិតវត្តបទុមវត្តី)',
    phone: '+855 12 888 999 / 098 444 321',
    email: 'contact@honglystore.com',
    website: 'https://honglystore.github.io/honglystore/',
    currency: 'USD',
    khrExchangeRate: 4100,
    taxPercentage: 0,
    invoicePrefix: 'HL-INV-',
    receiptFooter: 'សូមអរគុណដែលបានជួយគាំទ្រ ហុងលី​ លក់សម្ភារៈ​បុណ្យ! សូមជូនពរមានសិរីសួស្តី ជោគជ័យគ្រប់ភារកិច្ច។',
    enableLoyalty: true,
    theme: 'light',
    language: 'km',
    backupAuto: true,
  },
  activityLogs: [
    {
      id: 'log_1',
      userId: 'usr_superadmin',
      userName: 'Hong Ly (ម្ចាស់ហាង)',
      action: 'System Initialized',
      module: 'Settings',
      details: 'មូលដ្ឋានទិន្នន័យហាងហុងលីបានរៀបចំរួចរាល់។',
      timestamp: new Date().toISOString(),
    },
  ],
};

function getState(): StandaloneState {
  if (typeof window === 'undefined') return initialSeed;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSeed));
      return JSON.parse(JSON.stringify(initialSeed));
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0 || !Array.isArray(parsed.roles) || parsed.roles.length === 0) {
      const fresh = JSON.parse(JSON.stringify(initialSeed));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(initialSeed));
  }
}

function saveState(state: StandaloneState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export const standaloneDB = {
  isStaticHost(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hostname.endsWith('github.io') ||
      window.location.protocol === 'file:' ||
      window.location.hostname.includes('github')
    );
  },

  // Auth
  getCurrentUser() {
    const state = getState();
    const token = typeof window !== 'undefined' ? localStorage.getItem('nexus_auth_token') : null;
    let user = state.users[0] || initialSeed.users[0];
    if (token) {
      try {
        const part = token.split('.')[1] || '';
        if (part) {
          const parsed = JSON.parse(base64ToUtf8(part));
          const found = state.users.find(u => u.id === parsed.id || u.email === parsed.email);
          if (found && found.role) user = found;
        }
      } catch {
        // Fallback to default Super Admin
      }
    }
    const role = state.roles.find(r => r.name === user.role);
    const permissions = role ? role.permissions : initialSeed.roles[0].permissions;
    return { user, permissions };
  },

  switchRole(roleName: string) {
    const state = getState();
    const user = state.users.find(u => u.role === roleName && u.status !== 'disabled') ||
      state.users.find(u => u.role === roleName) || {
        id: `usr_${Date.now()}`,
        name: `${roleName} User`,
        email: `${roleName.toLowerCase().replace(/\s+/g, '')}@honglystore.com`,
        role: roleName,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
    const token = `standalone.${utf8ToBase64(JSON.stringify({ id: user.id, email: user.email, role: user.role }))}.signature`;
    if (typeof window !== 'undefined') {
      localStorage.setItem('nexus_auth_token', token);
    }
    return { token, user };
  },

  updateProfile(data: { name?: string; phone?: string; avatar?: string; newPassword?: string }) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const idx = state.users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      if (data.name) state.users[idx].name = data.name;
      if (data.phone !== undefined) state.users[idx].phone = data.phone;
      if (data.avatar !== undefined) state.users[idx].avatar = data.avatar;
      state.activityLogs.unshift({
        id: `log_${Date.now()}`,
        userId: user.id,
        userName: state.users[idx].name,
        action: 'Profile Updated',
        module: 'Auth',
        details: 'User updated profile details / avatar photo.',
        timestamp: new Date().toISOString(),
      });
      saveState(state);
      return { success: true, user: state.users[idx] };
    }
    return { success: true, user };
  },

  // Dashboard Stats (matches server /api/dashboard/stats response shape 1:1)
  getDashboardStats() {
    const state = getState();

    const completedOrders = state.orders.filter(o => o.status === 'completed');
    const totalSalesCount = completedOrders.length;
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

    const totalProducts = state.products.length;
    const totalOrders = state.orders.length;
    const totalCustomers = state.customers.length;

    const lowStockItems = state.products.filter(p => p.stockQuantity <= p.minStockAlert);
    const lowStockCount = lowStockItems.length;
    const pendingOrdersCount = state.orders.filter(o => o.status === 'pending').length;

    // Best selling products calculation
    const productSalesMap: Record<string, { product: any; unitsSold: number; totalRevenue: number }> = {};
    completedOrders.forEach(order => {
      (order.items || []).forEach((item: any) => {
        if (!productSalesMap[item.productId]) {
          const prod = state.products.find(p => p.id === item.productId);
          if (prod) {
            productSalesMap[item.productId] = { product: prod, unitsSold: 0, totalRevenue: 0 };
          }
        }
        if (productSalesMap[item.productId]) {
          productSalesMap[item.productId].unitsSold += item.quantity || 0;
          productSalesMap[item.productId].totalRevenue += item.total ?? (item.unitPrice * item.quantity);
        }
      });
    });

    const bestSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    // Daily Sales for chart (last 7 days)
    const dailyChart: { date: string; label: string; revenue: number; orders: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });

      const dayOrders = completedOrders.filter(o => (o.date || o.createdAt || '').startsWith(dateStr));
      const dayRev = dayOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

      dailyChart.push({
        date: dateStr,
        label: dayLabel,
        revenue: Number(dayRev.toFixed(2)),
        orders: dayOrders.length,
      });
    }

    // Monthly revenue chart (past 6 months)
    const monthlyChart: { month: string; revenue: number; profit: number }[] = [];
    for (let m = 5; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const monthKey = d.toISOString().slice(0, 7);
      const monthLabel = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      const monthOrders = completedOrders.filter(o => (o.date || o.createdAt || '').startsWith(monthKey));
      const monthRev = monthOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);

      let monthCost = 0;
      monthOrders.forEach(ord => {
        (ord.items || []).forEach((it: any) => {
          const prod = state.products.find(p => p.id === it.productId);
          if (prod) monthCost += prod.purchasePrice * it.quantity;
        });
      });

      const monthExpenses = state.expenses
        .filter(e => (e.date || '').startsWith(monthKey))
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      const netProfit = monthRev - monthCost - monthExpenses;

      monthlyChart.push({
        month: monthLabel,
        revenue: Number(monthRev.toFixed(2)),
        profit: Number(Math.max(0, netProfit).toFixed(2)),
      });
    }

    // Category sales share
    const categorySalesMap: Record<string, number> = {};
    completedOrders.forEach(order => {
      (order.items || []).forEach((item: any) => {
        const prod = state.products.find(p => p.id === item.productId);
        const cat = prod?.categoryName || 'Other';
        categorySalesMap[cat] = (categorySalesMap[cat] || 0) + (item.total ?? (item.unitPrice * item.quantity));
      });
    });

    const categoryShare = Object.entries(categorySalesMap).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));

    return {
      totalSalesCount,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalProducts,
      totalOrders,
      totalCustomers,
      lowStockCount,
      lowStockItems: lowStockItems.slice(0, 5),
      pendingOrdersCount,
      dailyChart,
      monthlyChart,
      categoryShare,
      bestSellingProducts,
      recentOrders: state.orders.slice(0, 6),
      recentTransactions: completedOrders.slice(0, 5),
    };
  },

  // Products
  getProducts(params?: { search?: string; category?: string; status?: string; sortBy?: string; sortOrder?: string }) {
    const state = getState();
    let res = state.products.map(p => ({
      ...p,
      purchasePrice: Number(p.purchasePrice) || 0,
      sellingPrice: Number(p.sellingPrice) || 0,
      stockQuantity: Number(p.stockQuantity) || 0,
      minStockAlert: Number(p.minStockAlert) || 5,
    }));
    if (params?.search) {
      const q = params.search.toLowerCase();
      res = res.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q)
      );
    }
    if (params?.category && params.category !== 'all') {
      res = res.filter(p => p.categoryId === params.category);
    }
    if (params?.status && params.status !== 'all') {
      res = res.filter(p => p.status === params.status);
    }
    if (params?.sortBy) {
      const order = params.sortOrder === 'desc' ? -1 : 1;
      res.sort((a, b) => {
        const valA = a[params.sortBy!];
        const valB = b[params.sortBy!];
        if (typeof valA === 'string') return valA.localeCompare(valB) * order;
        return ((valA || 0) - (valB || 0)) * order;
      });
    }
    return res;
  },

  createProduct(data: any) {
    const state = getState();
    const id = `prod_${Date.now()}`;
    const cat = state.categories.find(c => c.id === data.categoryId);
    const stockQty = Number(data.stockQuantity) || 0;
    const minAlert = Number(data.minStockAlert) || 5;
    const status = stockQty <= 0 ? 'out_of_stock' : stockQty <= minAlert ? 'low_stock' : 'in_stock';
    const newProduct = {
      ...data,
      id,
      categoryName: cat ? cat.name : data.categoryName || '',
      purchasePrice: Number(data.purchasePrice) || 0,
      sellingPrice: Number(data.sellingPrice) || 0,
      stockQuantity: stockQty,
      minStockAlert: minAlert,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status,
    };
    state.products.unshift(newProduct);
    saveState(state);
    return newProduct;
  },

  updateProduct(id: string, updates: any) {
    const state = getState();
    const idx = state.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      const merged = { ...state.products[idx], ...updates, updatedAt: new Date().toISOString() };
      if (updates.categoryId) {
        const cat = state.categories.find(c => c.id === updates.categoryId);
        if (cat) merged.categoryName = cat.name;
      }
      const qty = Number(merged.stockQuantity) || 0;
      const min = Number(merged.minStockAlert) || 5;
      merged.purchasePrice = Number(merged.purchasePrice) || 0;
      merged.sellingPrice = Number(merged.sellingPrice) || 0;
      merged.stockQuantity = qty;
      merged.minStockAlert = min;
      merged.status = qty <= 0 ? 'out_of_stock' : qty <= min ? 'low_stock' : 'in_stock';
      state.products[idx] = merged;
      saveState(state);
      return state.products[idx];
    }
    throw new Error('Product not found');
  },

  deleteProduct(id: string) {
    const state = getState();
    state.products = state.products.filter(p => p.id !== id);
    saveState(state);
    return { success: true };
  },

  // Categories
  getCategories() {
    const state = getState();
    return state.categories.map(c => ({
      ...c,
      productCount: state.products.filter(p => p.categoryId === c.id).length,
    }));
  },

  createCategory(data: any) {
    const state = getState();
    const newCat = { ...data, id: `cat_${Date.now()}`, createdAt: new Date().toISOString() };
    state.categories.push(newCat);
    saveState(state);
    return { ...newCat, productCount: 0 };
  },

  updateCategory(id: string, updates: any) {
    const state = getState();
    const idx = state.categories.findIndex(c => c.id === id);
    if (idx !== -1) {
      state.categories[idx] = { ...state.categories[idx], ...updates };
      saveState(state);
      return state.categories[idx];
    }
    throw new Error('Category not found');
  },

  deleteCategory(id: string) {
    const state = getState();
    state.categories = state.categories.filter(c => c.id !== id);
    saveState(state);
    return { success: true };
  },

  // POS & Checkout
  checkoutPOS(payload: any) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const nowIso = new Date().toISOString();
    const prefix = state.settings?.invoicePrefix || 'HL-INV-';
    const orderNumber = `${prefix}${Date.now().toString().slice(-6)}`;

    const itemsWithDetails = (payload.items || []).map((item: any) => {
      const prod = state.products.find(p => p.id === item.productId);
      const qty = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice ?? prod?.sellingPrice ?? 0);
      const itemDiscount = Number(item.discount) || 0;
      const sub = unitPrice * qty;
      return {
        productId: item.productId,
        productName: item.productName || prod?.name || 'Item',
        sku: item.sku || prod?.sku || '',
        quantity: qty,
        unitPrice,
        subtotal: sub,
        discount: itemDiscount,
        total: Math.max(0, sub - itemDiscount),
      };
    });

    const subtotal = Number(payload.subtotal ?? itemsWithDetails.reduce((s: number, i: any) => s + i.total, 0));
    const discount = Number(payload.discount) || 0;
    const taxRate = Number(state.settings?.taxPercentage || 0);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Number(payload.tax ?? (taxable * taxRate) / 100);
    const grandTotal = Number(payload.grandTotal ?? (taxable + tax));

    const cust = payload.customerId ? state.customers.find(c => c.id === payload.customerId) : null;

    const newOrder = {
      id: `ord_${Date.now()}`,
      orderNumber,
      customerId: payload.customerId || undefined,
      customerName: cust ? cust.name : payload.customerName || 'Walk-in Customer',
      items: itemsWithDetails,
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
      paymentMethod: payload.paymentMethod || 'cash',
      paymentStatus: 'completed',
      status: 'completed',
      cashierId: user?.id || 'usr_cashier',
      cashierName: user?.name || 'Cashier',
      date: nowIso,
      notes: payload.notes || '',
      currency: payload.currency || state.settings?.currency || 'USD',
      exchangeRate: state.settings?.khrExchangeRate || 4100,
    };

    // Deduct stock for sold items
    itemsWithDetails.forEach((item: any) => {
      const prod = state.products.find(p => p.id === item.productId);
      if (prod) {
        const prevStock = prod.stockQuantity;
        prod.stockQuantity = Math.max(0, prod.stockQuantity - item.quantity);
        prod.status =
          prod.stockQuantity <= 0
            ? 'out_of_stock'
            : prod.stockQuantity <= prod.minStockAlert
            ? 'low_stock'
            : 'in_stock';
        state.stockMovements.unshift({
          id: `mov_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          productId: prod.id,
          productName: prod.name,
          type: 'out',
          quantity: item.quantity,
          previousStock: prevStock,
          newStock: prod.stockQuantity,
          reason: `POS Sale #${orderNumber}`,
          userId: user?.id || 'usr_cashier',
          userName: user?.name || 'Cashier',
          date: nowIso,
        });
      }
    });

    // Update customer loyalty if selected
    if (cust) {
      cust.totalSpending = Number(((cust.totalSpending || 0) + grandTotal).toFixed(2));
      cust.loyaltyPoints = (cust.loyaltyPoints || 0) + Math.floor(grandTotal);
      if (cust.totalSpending >= 1000) cust.membershipLevel = 'Platinum';
      else if (cust.totalSpending >= 400) cust.membershipLevel = 'Gold';
      else if (cust.totalSpending >= 150) cust.membershipLevel = 'Silver';
    }

    state.orders.unshift(newOrder);
    state.activityLogs.unshift({
      id: `log_${Date.now()}`,
      userId: user?.id || 'usr_cashier',
      userName: user?.name || 'Cashier',
      action: 'POS Sale Completed',
      module: 'POS',
      details: `Order ${orderNumber} ($${grandTotal.toFixed(2)}) via ${newOrder.paymentMethod}`,
      timestamp: nowIso,
    });
    saveState(state);
    return newOrder;
  },

  // Orders
  getOrders(params?: { status?: string; search?: string }) {
    const state = getState();
    let res = [...state.orders];
    if (params?.status && params.status !== 'all') {
      res = res.filter(o => o.status === params.status);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      res = res.filter(
        o =>
          o.orderNumber.toLowerCase().includes(q) ||
          (o.customerName && o.customerName.toLowerCase().includes(q)) ||
          (o.cashierName && o.cashierName.toLowerCase().includes(q))
      );
    }
    return res;
  },

  updateOrderStatus(id: string, status: string, restockItems: boolean = false) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const ord = state.orders.find(o => o.id === id);
    if (!ord) throw new Error('Order not found');

    if (status === 'cancelled' && ord.status !== 'cancelled' && restockItems && Array.isArray(ord.items)) {
      ord.items.forEach((item: any) => {
        const prod = state.products.find(p => p.id === item.productId);
        if (prod) {
          const prev = prod.stockQuantity;
          prod.stockQuantity += item.quantity;
          prod.status = prod.stockQuantity <= prod.minStockAlert ? 'low_stock' : 'in_stock';
          state.stockMovements.unshift({
            id: `mov_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            productId: prod.id,
            productName: prod.name,
            type: 'in',
            quantity: item.quantity,
            previousStock: prev,
            newStock: prod.stockQuantity,
            reason: `Order Cancelled Restock #${ord.orderNumber}`,
            userId: user?.id || 'usr_superadmin',
            userName: user?.name || 'Admin',
            date: new Date().toISOString(),
          });
        }
      });
      ord.paymentStatus = 'refunded';
    }

    ord.status = status;
    saveState(state);
    return ord;
  },

  // Inventory
  getInventoryValuation() {
    const state = getState();
    let totalCostValuation = 0;
    let totalRetailValuation = 0;
    let totalStockUnits = 0;

    state.products.forEach(p => {
      const qty = Number(p.stockQuantity) || 0;
      totalCostValuation += (Number(p.purchasePrice) || 0) * qty;
      totalRetailValuation += (Number(p.sellingPrice) || 0) * qty;
      totalStockUnits += qty;
    });

    const potentialProfit = totalRetailValuation - totalCostValuation;
    const marginPercentage = totalRetailValuation > 0 ? (potentialProfit / totalRetailValuation) * 100 : 0;

    return {
      totalCostValuation: Number(totalCostValuation.toFixed(2)),
      totalRetailValuation: Number(totalRetailValuation.toFixed(2)),
      potentialProfit: Number(potentialProfit.toFixed(2)),
      marginPercentage: Number(marginPercentage.toFixed(1)),
      totalStockUnits,
      lowStockCount: state.products.filter(p => p.stockQuantity <= p.minStockAlert).length,
    };
  },

  getStockMovements(params?: { productId?: string; type?: string }) {
    const state = getState();
    let res = [...state.stockMovements];
    if (params?.productId) {
      res = res.filter(m => m.productId === params.productId);
    }
    if (params?.type && params.type !== 'all') {
      res = res.filter(m => m.type === params.type);
    }
    return res.slice(0, 100);
  },

  adjustStock(data: { productId: string; type: string; quantity: number; reason: string }) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const prod = state.products.find(p => p.id === data.productId);
    if (!prod) throw new Error('Product not found');

    const prev = prod.stockQuantity;
    const qty = Number(data.quantity) || 0;
    if (data.type === 'in') {
      prod.stockQuantity = prev + qty;
    } else if (data.type === 'out') {
      prod.stockQuantity = Math.max(0, prev - qty);
    } else {
      // adjustment sets exact physical count
      prod.stockQuantity = Math.max(0, qty);
    }

    prod.status =
      prod.stockQuantity <= 0
        ? 'out_of_stock'
        : prod.stockQuantity <= prod.minStockAlert
        ? 'low_stock'
        : 'in_stock';

    const mov = {
      id: `mov_${Date.now()}`,
      productId: prod.id,
      productName: prod.name,
      type: data.type,
      quantity: qty,
      previousStock: prev,
      newStock: prod.stockQuantity,
      reason: data.reason,
      userId: user?.id || 'usr_superadmin',
      userName: user?.name || 'Hong Ly',
      date: new Date().toISOString(),
    };
    state.stockMovements.unshift(mov);
    saveState(state);
    return mov;
  },

  // Customers
  getCustomers(params?: { search?: string; tier?: string }) {
    const state = getState();
    let res = [...state.customers];
    if (params?.tier && params.tier !== 'all') {
      res = res.filter(c => c.membershipLevel === params.tier);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      res = res.filter(
        c =>
          c.name.toLowerCase().includes(q) ||
          (c.phone || '').includes(q) ||
          (c.email || '').toLowerCase().includes(q)
      );
    }
    return res;
  },

  createCustomer(data: any) {
    const state = getState();
    const newCust = {
      ...data,
      id: `cust_${Date.now()}`,
      totalSpending: Number(data.totalSpending) || 0,
      loyaltyPoints: Number(data.loyaltyPoints) || 0,
      membershipLevel: data.membershipLevel || 'Bronze',
      createdAt: new Date().toISOString(),
    };
    state.customers.push(newCust);
    saveState(state);
    return newCust;
  },

  updateCustomer(id: string, data: any) {
    const state = getState();
    const idx = state.customers.findIndex(c => c.id === id);
    if (idx !== -1) {
      state.customers[idx] = { ...state.customers[idx], ...data };
      saveState(state);
      return state.customers[idx];
    }
    throw new Error('Customer not found');
  },

  deleteCustomer(id: string) {
    const state = getState();
    state.customers = state.customers.filter(c => c.id !== id);
    saveState(state);
    return { success: true };
  },

  // Suppliers
  getSuppliers() {
    return getState().suppliers;
  },

  createSupplier(data: any) {
    const state = getState();
    const newSup = {
      ...data,
      id: `sup_${Date.now()}`,
      outstandingBalance: Number(data.outstandingBalance) || 0,
      createdAt: new Date().toISOString(),
    };
    state.suppliers.push(newSup);
    saveState(state);
    return newSup;
  },

  updateSupplier(id: string, data: any) {
    const state = getState();
    const idx = state.suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
      state.suppliers[idx] = { ...state.suppliers[idx], ...data };
      saveState(state);
      return state.suppliers[idx];
    }
    throw new Error('Supplier not found');
  },

  deleteSupplier(id: string) {
    const state = getState();
    state.suppliers = state.suppliers.filter(s => s.id !== id);
    saveState(state);
    return { success: true };
  },

  // Purchases
  getPurchases() {
    return getState().purchases;
  },

  createPurchase(data: any) {
    const state = getState();
    const supplier = state.suppliers.find(s => s.id === data.supplierId);
    const items = (data.items || []).map((it: any) => {
      const prod = state.products.find(p => p.id === it.productId);
      const qty = Number(it.quantity) || 1;
      const price = Number(it.purchasePrice ?? prod?.purchasePrice ?? 0);
      return {
        productId: it.productId,
        productName: it.productName || prod?.name || '',
        sku: it.sku || prod?.sku || '',
        quantity: qty,
        purchasePrice: price,
        totalCost: Number((qty * price).toFixed(2)),
      };
    });
    const totalCost = items.reduce((s: number, i: any) => s + i.totalCost, 0);
    const newPo = {
      ...data,
      id: `po_${Date.now()}`,
      purchaseNumber: `PO-${Date.now().toString().slice(-6)}`,
      supplierName: supplier ? supplier.name : data.supplierName || 'Supplier',
      items,
      totalCost: Number(totalCost.toFixed(2)),
      paymentStatus: data.paymentStatus || 'pending',
      status: 'ordered',
      date: new Date().toISOString(),
    };
    state.purchases.unshift(newPo);
    saveState(state);
    return newPo;
  },

  receivePurchase(id: string) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const po = state.purchases.find(p => p.id === id);
    if (!po) throw new Error('Purchase order not found');

    po.status = 'received';
    po.paymentStatus = 'paid';
    po.receivedDate = new Date().toISOString();

    if (Array.isArray(po.items)) {
      po.items.forEach((item: any) => {
        const prod = state.products.find(p => p.id === item.productId);
        if (prod) {
          const prev = prod.stockQuantity;
          prod.stockQuantity += item.quantity;
          prod.status = prod.stockQuantity <= prod.minStockAlert ? 'low_stock' : 'in_stock';
          state.stockMovements.unshift({
            id: `mov_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            productId: prod.id,
            productName: prod.name,
            type: 'in',
            quantity: item.quantity,
            previousStock: prev,
            newStock: prod.stockQuantity,
            reason: `Purchase Received #${po.purchaseNumber}`,
            userId: user?.id || 'usr_superadmin',
            userName: user?.name || 'Admin',
            date: new Date().toISOString(),
          });
        }
      });
    }
    saveState(state);
    return po;
  },

  cancelPurchase(id: string) {
    const state = getState();
    const po = state.purchases.find(p => p.id === id);
    if (po) {
      po.status = 'cancelled';
      saveState(state);
      return po;
    }
    return { success: true };
  },

  // Expenses
  getExpenses(params?: { category?: string; month?: string }) {
    const state = getState();
    let res = [...state.expenses];
    if (params?.category && params.category !== 'all') {
      res = res.filter(e => e.category === params.category);
    }
    if (params?.month) {
      res = res.filter(e => (e.date || '').startsWith(params.month!));
    }
    return res;
  },

  createExpense(data: any) {
    const state = getState();
    const { user } = this.getCurrentUser();
    const newExp = {
      ...data,
      id: `exp_${Date.now()}`,
      amount: Number(data.amount) || 0,
      date: data.date || new Date().toISOString(),
      recordedBy: data.recordedBy || user?.name || 'Admin',
    };
    state.expenses.unshift(newExp);
    saveState(state);
    return newExp;
  },

  deleteExpense(id: string) {
    const state = getState();
    state.expenses = state.expenses.filter(e => e.id !== id);
    saveState(state);
    return { success: true };
  },

  // Reports (matches server /api/reports response shape 1:1)
  getReports(range: string = 'month') {
    const state = getState();
    const completedOrders = state.orders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const totalDiscounts = completedOrders.reduce((sum, o) => sum + (o.discount || 0), 0);
    const totalTax = completedOrders.reduce((sum, o) => sum + (o.tax || 0), 0);

    let cogs = 0;
    completedOrders.forEach(ord => {
      (ord.items || []).forEach((it: any) => {
        const prod = state.products.find(p => p.id === it.productId);
        if (prod) cogs += (prod.purchasePrice || 0) * (it.quantity || 0);
      });
    });

    const grossProfit = totalRevenue - cogs;
    const totalExpenses = state.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const netProfit = grossProfit - totalExpenses;

    const paymentBreakdown: Record<string, { count: number; total: number }> = {};
    completedOrders.forEach(o => {
      if (!paymentBreakdown[o.paymentMethod]) {
        paymentBreakdown[o.paymentMethod] = { count: 0, total: 0 };
      }
      paymentBreakdown[o.paymentMethod].count += 1;
      paymentBreakdown[o.paymentMethod].total += o.grandTotal || 0;
    });

    const productPerformance: Record<string, { name: string; sku: string; qty: number; revenue: number; profit: number }> = {};
    completedOrders.forEach(o => {
      (o.items || []).forEach((it: any) => {
        const prod = state.products.find(p => p.id === it.productId);
        const cost = prod ? (prod.purchasePrice || 0) * (it.quantity || 0) : 0;
        const itemTotal = it.total ?? (it.unitPrice * it.quantity);
        if (!productPerformance[it.productId]) {
          productPerformance[it.productId] = {
            name: it.productName || prod?.name || 'Item',
            sku: it.sku || prod?.sku || '',
            qty: 0,
            revenue: 0,
            profit: 0,
          };
        }
        productPerformance[it.productId].qty += it.quantity || 0;
        productPerformance[it.productId].revenue += itemTotal;
        productPerformance[it.productId].profit += itemTotal - cost;
      });
    });

    const performanceList = Object.values(productPerformance).sort((a, b) => b.revenue - a.revenue);

    return {
      range,
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        cogs: Number(cogs.toFixed(2)),
        grossProfit: Number(grossProfit.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        netProfit: Number(netProfit.toFixed(2)),
        totalDiscounts: Number(totalDiscounts.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        orderCount: completedOrders.length,
      },
      paymentBreakdown,
      productPerformance: performanceList,
      expensesByCategory: state.expenses.reduce((acc: Record<string, number>, curr: any) => {
        acc[curr.category] = (acc[curr.category] || 0) + (curr.amount || 0);
        return acc;
      }, {}),
    };
  },

  // Users & Roles
  getUsers() {
    return getState().users;
  },

  createUser(data: any) {
    const state = getState();
    const newUser = {
      ...data,
      id: `usr_${Date.now()}`,
      status: 'active',
      avatar: data.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80',
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    saveState(state);
    return newUser;
  },

  updateUser(id: string, data: any) {
    const state = getState();
    const idx = state.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      state.users[idx] = { ...state.users[idx], ...data };
      saveState(state);
      return state.users[idx];
    }
    throw new Error('User not found');
  },

  toggleUserStatus(id: string) {
    const state = getState();
    const user = state.users.find(u => u.id === id);
    if (!user) throw new Error('User not found');
    user.status = user.status === 'active' ? 'disabled' : 'active';
    saveState(state);
    return user;
  },

  getRoles() {
    const state = getState();
    return { roles: state.roles, permissions: state.permissions };
  },

  updateRole(id: string, data: any) {
    const state = getState();
    const idx = state.roles.findIndex(r => r.id === id);
    if (idx !== -1) {
      state.roles[idx] = { ...state.roles[idx], ...data };
      saveState(state);
      return state.roles[idx];
    }
    throw new Error('Role not found');
  },

  // Settings & Backup
  getSettings() {
    return getState().settings;
  },

  updateSettings(updates: any) {
    const state = getState();
    state.settings = { ...state.settings, ...updates };
    saveState(state);
    return state.settings;
  },

  exportBackup() {
    return getState();
  },

  restoreBackup(backupData: Partial<StandaloneState>) {
    const current = getState();
    const merged = { ...current, ...backupData };
    saveState(merged);
    return { success: true };
  },

  // Notifications
  getNotifications() {
    return getState().notifications;
  },

  markNotificationRead(id: string) {
    const state = getState();
    const notif = state.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      saveState(state);
    }
    return { success: true };
  },

  markAllNotificationsRead() {
    const state = getState();
    state.notifications.forEach(n => (n.read = true));
    saveState(state);
    return { success: true };
  },

  // Activity Logs
  getActivityLogs(params?: { module?: string; search?: string }) {
    const state = getState();
    let res = [...state.activityLogs];
    if (params?.module && params.module !== 'all') {
      res = res.filter(l => l.module === params.module);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      res = res.filter(
        l =>
          l.action.toLowerCase().includes(q) ||
          l.userName.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q)
      );
    }
    return res;
  },
};
