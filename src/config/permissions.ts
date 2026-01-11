export type Permission =
  | "user.create"
  | "user.read"
  | "user.update"
  | "user.delete"
  | "supplier.create"
  | "supplier.read"
  | "supplier.update"
  | "supplier.delete"
  | "customer.create"
  | "customer.read"
  | "customer.update"
  | "customer.delete"
  | "product.create"
  | "product.read"
  | "product.update"
  | "product.delete"
  | "warehouse.create"
  | "warehouse.read"
  | "warehouse.update"
  | "warehouse.delete"
  | "purchase.create"
  | "purchase.read"
  | "purchase.update"
  | "purchase.delete"
  | "sales.create"
  | "sales.read"
  | "sales.update"
  | "sales.delete"
  | "report.read"
  | "role.create"
  | "role.read"
  | "role.update"
  | "role.delete"
  | "dashboard.read"
  | "batch.read"
  | "batch.update"
  | "batch.delete"
  | "stock.read"
  | "company.read"
  | "company.update";

export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "PURCHASE_USER"
  | "SALES_USER"
  | "VIEWER";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: [
    "user.create",
    "user.read",
    "user.update",
    "user.delete",
    "supplier.create",
    "supplier.read",
    "supplier.update",
    "supplier.delete",
    "customer.create",
    "customer.read",
    "customer.update",
    "customer.delete",
    "product.create",
    "product.read",
    "product.update",
    "product.delete",
    "warehouse.create",
    "warehouse.read",
    "warehouse.update",
    "warehouse.delete",
    "purchase.create",
    "purchase.read",
    "purchase.update",
    "purchase.delete",
    "sales.create",
    "sales.read",
    "sales.update",
    "sales.delete",
    "report.read",
    "role.create",
    "role.read",
    "role.update",
    "role.delete",
    "dashboard.read",
    "batch.read",
    "batch.update",
    "batch.delete",
    "stock.read",
    "company.read",
    "company.update",
  ],
  ADMIN: [
    "user.create",
    "user.read",
    "user.update",
    "user.delete",
    "supplier.create",
    "supplier.read",
    "supplier.update",
    "supplier.delete",
    "customer.create",
    "customer.read",
    "customer.update",
    "customer.delete",
    "product.create",
    "product.read",
    "product.update",
    "product.delete",
    "warehouse.create",
    "warehouse.read",
    "warehouse.update",
    "warehouse.delete",
    "purchase.create",
    "purchase.read",
    "sales.create",
    "sales.read",
    "report.read",
    "role.create",
    "role.read",
    "role.update",
    "role.delete",
    "dashboard.read",
    "batch.read",
    "batch.update",
    "batch.delete",
    "stock.read",
    "company.read",
    "company.update",
  ],
  PURCHASE_USER: [
    "supplier.create",
    "supplier.read",
    "supplier.update",
    "supplier.delete",
    "product.create",
    "product.read",
    "product.update",
    "warehouse.read",
    "purchase.create",
    "purchase.read",
    "purchase.update",
    "purchase.delete",
    "batch.read",
    "batch.update",
    "stock.read",
    "dashboard.read",
  ],
  SALES_USER: [
    "customer.create",
    "customer.read",
    "customer.update",
    "customer.delete",
    "product.read",
    "warehouse.read",
    "sales.create",
    "sales.read",
    "sales.update",
    "sales.delete",
    "batch.read",
    "stock.read",
    "dashboard.read",
  ],
  VIEWER: [
    "user.read",
    "supplier.read",
    "customer.read",
    "product.read",
    "warehouse.read",
    "purchase.read",
    "sales.read",
    "report.read",
    "batch.read",
    "stock.read",
    "dashboard.read",
    "company.read",
  ],
};
