import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, type } = body;

    const category = await prisma.category.update({
      where: { id },
      data: { name, type }
    });

    return NextResponse.json(category);
  } catch (error: any) {
    console.error("Error updating category:", error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Une catégorie avec ce nom existe déjà pour ce type" }, { status: 400 });
    }
    return NextResponse.json({ error: "Échec de la mise à jour" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Check if category is used in products or expenses
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ error: "Catégorie introuvable" }, { status: 404 });
    }

    if (category.type === "product") {
      const productCount = await prisma.product.count({ where: { category: category.name } });
      if (productCount > 0) {
        return NextResponse.json({ error: `Impossible de supprimer : ${productCount} produit(s) utilisent cette catégorie` }, { status: 400 });
      }
    } else {
      const expenseCount = await prisma.expense.count({ where: { category: category.name } });
      if (expenseCount > 0) {
        return NextResponse.json({ error: `Impossible de supprimer : ${expenseCount} dépense(s) utilisent cette catégorie` }, { status: 400 });
      }
    }

    await prisma.category.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json({ error: "Échec de la suppression" }, { status: 500 });
  }
}
