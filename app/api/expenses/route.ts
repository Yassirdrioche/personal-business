import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

// POST create expense
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = expenseSchema.parse(body);

    const expense = await prisma.expense.create({
      data: {
        title: validated.title,
        amount: validated.amount,
        category: validated.category,
        description: validated.description || null,
        productId: validated.productId || null,
        date: validated.date ? new Date(validated.date) : new Date(),
      },
      include: {
        product: true
      }
    });

    await prisma.activityLog.create({
      data: { action: "created", entity: "expense", entityId: expense.id, details: expense.title },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error: any) {
    if (error?.issues) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
