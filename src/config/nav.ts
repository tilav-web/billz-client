import {
  BarChart3,
  Boxes,
  Gift,
  LayoutDashboard,
  Package,
  ScanLine,
  Settings,
  ShoppingCart,
  Tag,
  Truck,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  /** i18n kaliti: `nav.<key>` */
  key: string;
  href: string;
  icon: LucideIcon;
  /** Ko'rsatish uchun kerakli permission (yo'q → hammaga ko'rinadi). */
  permission?: string;
  /** Kamida bittasi bo'lsa ko'rsatiladi. */
  anyOf?: string[];
}

export interface NavSection {
  /** i18n kaliti: `nav.section.<labelKey>` (bo'sh → guruh sarlavhasiz). */
  labelKey?: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [{ key: "dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    labelKey: "catalog",
    items: [
      { key: "products", href: "/products", icon: Package, permission: "product.read" },
      { key: "inventory", href: "/inventory", icon: Boxes, permission: "stock.read" },
      { key: "procurement", href: "/procurement", icon: Truck, permission: "purchase.read" },
    ],
  },
  {
    labelKey: "sales",
    items: [
      { key: "pos", href: "/pos", icon: ScanLine, permission: "sale.create" },
      { key: "sales", href: "/sales", icon: ShoppingCart, permission: "sale.read" },
      { key: "customers", href: "/customers", icon: Users, permission: "customer.read" },
      { key: "loyalty", href: "/loyalty", icon: Gift, permission: "loyalty.read" },
      { key: "discounts", href: "/discounts", icon: Tag, permission: "discount.read" },
    ],
  },
  {
    labelKey: "analytics",
    items: [
      {
        key: "reports",
        href: "/reports",
        icon: BarChart3,
        anyOf: ["report.sales", "report.inventory", "report.financial", "report.customer"],
      },
    ],
  },
  {
    labelKey: "management",
    items: [
      { key: "users", href: "/users", icon: UserCog, permission: "user.read" },
      { key: "settings", href: "/settings", icon: Settings, permission: "settings.read" },
    ],
  },
];
