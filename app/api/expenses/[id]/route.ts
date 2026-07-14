import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

// PUT update expense
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validated = expenseSchema.parse(body);

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        title: validated.title,
        amount: validated.amount,
        category: validated.category,
        description: validated.description || null,
        productId: validated.productId || null,
        date: validated.date ? new Date(validated.date) : undefined,
      },
      include: {
        product: true
      }
    });

    await prisma.activityLog.create({
      data: { action: "updated", entity: "expense", entityId: expense.id, details: expense.title },
    });

    return NextResponse.json(expense);
  } catch (error: any) {
    if (error?.issues) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

// DELETE expense
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.expense.delete({ where: { id } });

    await prisma.activityLog.create({
      data: { action: "deleted", entity: "expense", entityId: id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
