import type { ApiRoute } from "./api";

export type LookupName = "items" | "suppliers" | "orders" | "equipment" | "users";
export type FieldType = "text" | "number" | "date" | "textarea" | "select" | "password";

export type FieldConfig = {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  min?: number;
  step?: number;
  options?: string[];
  source?: LookupName;
  optional?: boolean;
};

export type ColumnConfig = {
  name: string;
  label: string;
  source?: LookupName;
  currency?: boolean;
  optionalRelation?: string;
};

export type ModuleConfig = {
  title: string;
  description?: string;
  listRoute: ApiRoute;
  idField: string;
  fields: FieldConfig[];
  columns: ColumnConfig[];
  lookups?: Partial<Record<LookupName, ApiRoute>>;
  createLabel?: string;
  readOnly?: boolean;
};

export const moduleConfigs: Record<string, ModuleConfig> = {
  Items: {
    title: "Items",
    listRoute: { endpoint: "items" },
    idField: "ItemID",
    lookups: { suppliers: { endpoint: "management", resource: "suppliers" } },
    fields: [
      { name: "ItemName", label: "Item Name", required: true },
      { name: "Category", label: "Category", required: true, type: "select", options: ["Medical Supplies", "Equipment", "Pharmaceuticals"] },
      { name: "UnitOfMeasurement", label: "Unit of Measurement", required: true },
      { name: "ReorderPoint", label: "Reorder Point", required: true, type: "number", min: 0 },
      { name: "SupplierID", label: "Supplier", type: "select", source: "suppliers", optional: true },
      { name: "Description", label: "Description", type: "textarea" },
    ],
    columns: [
      { name: "ItemName", label: "Item" },
      { name: "Category", label: "Category" },
      { name: "UnitOfMeasurement", label: "Unit" },
      { name: "ReorderPoint", label: "Reorder point" },
      { name: "SupplierID", label: "Supplier", source: "suppliers", optionalRelation: "None" },
    ],
  },
  Inventory: {
    title: "Inventory",
    listRoute: { endpoint: "inventory" },
    idField: "InventoryID",
    lookups: { items: { endpoint: "items" } },
    fields: [
      { name: "ItemID", label: "Item", required: true, type: "select", source: "items" },
      { name: "QuantityInStock", label: "Quantity in Stock", required: true, type: "number", min: 0 },
      { name: "PurchasePrice", label: "Purchase Price (UGX)", type: "number", min: 0, optional: true },
      { name: "ExpiryDate", label: "Expiry Date", type: "date", optional: true },
      { name: "Location", label: "Storage Location", type: "text", optional: true },
    ],
    columns: [
      { name: "ItemName", label: "Item" },
      { name: "QuantityInStock", label: "In stock" },
      { name: "PurchasePrice", label: "Purchase price", currency: true },
      { name: "ExpiryDate", label: "Expiry date" },
      { name: "Location", label: "Location" },
    ],
  },
  Suppliers: {
    title: "Suppliers",
    listRoute: { endpoint: "management", resource: "suppliers" },
    idField: "SupplierID",
    fields: [
      { name: "SupplierName", label: "Supplier name", required: true },
      { name: "ContactInformation", label: "Contact information", type: "textarea" },
    ],
    columns: [
      { name: "SupplierName", label: "Supplier" },
      { name: "ContactInformation", label: "Contact information" },
    ],
  },
  Orders: {
    title: "Orders",
    listRoute: { endpoint: "management", resource: "orders" },
    idField: "OrderID",
    lookups: { suppliers: { endpoint: "management", resource: "suppliers" } },
    fields: [
      { name: "SupplierID", label: "Supplier", type: "select", source: "suppliers", required: true },
      { name: "OrderDate", label: "Order date", type: "date", required: true },
      { name: "ExpectedDeliveryDate", label: "Expected delivery", type: "date", optional: true },
      { name: "Status", label: "Status", type: "select", options: ["Pending", "Shipped", "Received", "Cancelled"], required: true },
    ],
    columns: [
      { name: "SupplierID", label: "Supplier", source: "suppliers" },
      { name: "OrderDate", label: "Order date" },
      { name: "ExpectedDeliveryDate", label: "Expected delivery" },
      { name: "Status", label: "Status" },
    ],
  },
  "Order Items": {
    title: "Order items",
    listRoute: { endpoint: "management", resource: "orderitems" },
    idField: "OrderItemID",
    lookups: {
      orders: { endpoint: "management", resource: "orders" },
      items: { endpoint: "items" },
    },
    fields: [
      { name: "OrderID", label: "Order", type: "select", source: "orders", required: true },
      { name: "ItemID", label: "Item", type: "select", source: "items", required: true },
      { name: "QuantityOrdered", label: "Quantity ordered", type: "number", min: 1, required: true },
      { name: "UnitPrice", label: "Unit price", type: "number", min: 0, step: 0.01, required: true },
    ],
    columns: [
      { name: "OrderID", label: "Order" },
      { name: "ItemName", label: "Item" },
      { name: "QuantityOrdered", label: "Quantity" },
      { name: "UnitPrice", label: "Unit price", currency: true },
    ],
  },
  Equipment: {
    title: "Equipment",
    listRoute: { endpoint: "management", resource: "equipment" },
    idField: "EquipmentID",
    fields: [
      { name: "EquipmentName", label: "Equipment name", required: true },
      { name: "Description", label: "Description", type: "textarea" },
      { name: "EquipmentCondition", label: "Condition", type: "select", options: ["New", "Used", "Under Repair", "Damaged"], required: true },
      { name: "Location", label: "Location" },
      { name: "MaintenanceSchedule", label: "Maintenance schedule", type: "date" },
    ],
    columns: [
      { name: "EquipmentName", label: "Equipment" },
      { name: "EquipmentCondition", label: "Condition" },
      { name: "Location", label: "Location" },
      { name: "MaintenanceSchedule", label: "Maintenance schedule" },
    ],
  },
  Maintenance: {
    title: "Maintenance",
    listRoute: { endpoint: "management", resource: "maintenance" },
    idField: "MaintenanceID",
    lookups: { equipment: { endpoint: "management", resource: "equipment" } },
    fields: [
      { name: "EquipmentID", label: "Equipment", type: "select", source: "equipment", required: true },
      { name: "MaintenanceDate", label: "Maintenance date", type: "date", required: true },
      { name: "Description", label: "Work performed", type: "textarea" },
      { name: "Cost", label: "Cost", type: "number", min: 0, step: 0.01, optional: true },
      { name: "Technician", label: "Technician" },
    ],
    columns: [
      { name: "EquipmentName", label: "Equipment" },
      { name: "MaintenanceDate", label: "Date" },
      { name: "Description", label: "Work performed" },
      { name: "Cost", label: "Cost", currency: true },
      { name: "Technician", label: "Technician" },
    ],
  },
  Transactions: {
    title: "Transactions",
    listRoute: { endpoint: "management", resource: "transactions" },
    idField: "TransactionID",
    readOnly: true,
    createLabel: "Add New",
    lookups: { items: { endpoint: "items" } },
    fields: [
      { name: "ItemID", label: "Item", type: "select", source: "items", required: true },
      { name: "TransactionType", label: "Transaction type", type: "select", options: ["Purchase", "Usage", "Return", "Disposal"], required: true },
      { name: "Quantity", label: "Quantity", type: "number", min: 1, required: true },
      { name: "Remarks", label: "Remarks", type: "textarea" },
    ],
    columns: [
      { name: "ItemID", label: "Item", source: "items" },
      { name: "TransactionType", label: "Type" },
      { name: "Quantity", label: "Quantity" },
      { name: "TransactionDate", label: "Date" },
      { name: "Remarks", label: "Remarks" },
    ],
  },
  "Access Control": {
    title: "Access control",
    listRoute: { endpoint: "management", resource: "accesscontrol" },
    idField: "AccessControlID",
    lookups: {
      users: { endpoint: "management", resource: "users" },
      items: { endpoint: "items" },
    },
    fields: [
      { name: "UserID", label: "User", type: "select", source: "users", required: true },
      { name: "ItemID", label: "Item (optional)", type: "select", source: "items", optional: true },
      { name: "AccessLevel", label: "Access level", type: "select", options: ["No Access", "Read-Only", "Read-Write"], required: true },
    ],
    columns: [
      { name: "UserID", label: "User", source: "users" },
      { name: "ItemID", label: "Item", source: "items", optionalRelation: "All items" },
      { name: "AccessLevel", label: "Access level" },
    ],
  },
};

export function getSourceId(source: LookupName): string {
  return {
    items: "ItemID",
    suppliers: "SupplierID",
    orders: "OrderID",
    equipment: "EquipmentID",
    users: "UserID",
  }[source];
}

export function getSourceLabel(source: LookupName, row: Record<string, unknown>): string {
  if (source === "items") return String(row.ItemName ?? "");
  if (source === "suppliers") return String(row.SupplierName ?? "");
  if (source === "equipment") return String(row.EquipmentName ?? "");
  if (source === "users") return `${String(row.Username ?? "")} (${String(row.Role ?? "")})`;
  return `Order #${String(row.OrderID ?? "")}`;
}
