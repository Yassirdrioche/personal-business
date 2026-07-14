import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  purchasePrice: z.coerce.number().min(0, "Must be a positive number"),
  sellingPrice: z.coerce.number().min(0, "Must be a positive number"),
  stock: z.coerce.number().int().min(0, "Must be a non-negative integer"),
});

export const invoiceItemSchema = z.object({
  productId: z.string().optional(),
  name: z.string().min(1, "Item name is required"),
  quantity: z.coerce.number().int().min(1),
  unitPrice: z.coerce.number().min(0),
  subtotal: z.coerce.number().min(0),
});

export const invoiceSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email().optional().or(z.literal("")),
  customerPhone: z.string().optional(),
  paidAmount: z.coerce.number().min(0).default(0),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});

export const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.coerce.number().min(0, "Must be a positive number"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  productId: z.string().optional(),
  date: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
