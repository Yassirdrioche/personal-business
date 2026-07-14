import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { invoiceSchema } from "@/lib/validations";
import { generateInvoiceNumber } from "@/lib/utils";

// POST create invoice
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = invoiceSchema.parse(body);

    const invoiceNumber = generateInvoiceNumber();
    
    // Calculate total
    const totalAmount = validated.items.reduce((acc, item) => acc + item.subtotal, 0);
    const paidAmount = validated.paidAmount || 0;
    
    let status = "unpaid";
    if (paidAmount >= totalAmount && totalAmount > 0) {
      status = "paid";
    } else if (paidAmount > 0) {
      status = "partial";
    }

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerName: validated.customerName,
        customerEmail: validated.customerEmail || null,
        customerPhone: validated.customerPhone || null,
        totalAmount,
        paidAmount,
        status,
        notes: validated.notes || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        items: {
          create: validated.items.map(item => ({
            productId: item.productId || null,
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          }))
        }
      },
      include: {
        items: true
      }
    });

    await prisma.activityLog.create({
      data: { action: "created", entity: "invoice", entityId: invoice.id, details: invoice.invoiceNumber },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error: any) {
    if (error?.issues) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  }
}
