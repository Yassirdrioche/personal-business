import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations";

// GET all products
export async function GET() {
  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST create product
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = productSchema.parse(body);

    const product = await prisma.product.create({ data: validated });

    await prisma.activityLog.create({
      data: { action: "created", entity: "product", entityId: product.id, details: product.name },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    if (error?.issues) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
