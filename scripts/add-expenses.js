const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categories = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Supplies', 'Transport', 'Maintenance', 'Other'];
  
  const expenses = [];
  
  for (let i = 0; i < 20; i++) {
    // Generate dates over the last 6 months
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 180));
    
    expenses.push({
      title: 'Expense ' + (i + 1),
      amount: Math.floor(Math.random() * 500) + 50,
      category: categories[Math.floor(Math.random() * categories.length)],
      date: date,
      description: 'Auto-generated expense'
    });
  }

  await prisma.expense.createMany({
    data: expenses
  });
  
  console.log('Added 20 sample expenses.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
