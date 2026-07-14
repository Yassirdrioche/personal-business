const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  
  const admin = await prisma.user.upsert({
    where: { email: "yassirdrioche@gmail.com" },
    update: {},
    create: {
      email: "yassirdrioche@gmail.com",
      name: "Yassir",
      password: adminPassword,
      role: "admin",
    },
  });

  console.log("Admin user created/verified:", admin.email);
  console.log("Password is: admin123");

  // Create a sample product
  const product = await prisma.product.create({
    data: {
      name: "Premium Widget",
      category: "Tools",
      description: "A high-quality widget",
      purchasePrice: 15.00,
      sellingPrice: 45.00,
      stock: 100,
    }
  });

  console.log("Sample product created:", product.name);

  // Create a sample expense
  await prisma.expense.create({
    data: {
      title: "Office Supplies",
      amount: 150.00,
      category: "Supplies",
      date: new Date(),
    }
  });
  
  console.log("Sample expense created");

  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
