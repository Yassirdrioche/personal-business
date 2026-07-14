const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const productCats = ['Electronics', 'Clothing', 'Food & Beverage', 'Office Supplies', 'Tools', 'Other'];
  const expenseCats = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Supplies', 'Transport', 'Maintenance', 'Other'];

  for (const name of productCats) {
    await prisma.category.upsert({
      where: { name_type: { name, type: 'product' } },
      update: {},
      create: { name, type: 'product' }
    });
  }

  for (const name of expenseCats) {
    await prisma.category.upsert({
      where: { name_type: { name, type: 'expense' } },
      update: {},
      create: { name, type: 'expense' }
    });
  }

  console.log('Categories seeded successfully!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
