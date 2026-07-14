# Personal Business Dashboard

A modern ERP-style business management application built with **Next.js**. The dashboard helps manage products, sales, expenses, invoices, and financial reports through a clean and responsive interface.

---

# Features

## Dashboard

- Business overview
- Revenue, expenses, and profit summary
- Financial statistics
- Recent activity
- Quick access to all modules

---

## Product Management

- Create, edit, and delete products
- Manage stock quantities
- Purchase and selling price tracking
- Product performance insights

---

## Sales & Invoices

- Create professional invoices
- Customer payment tracking
- Remaining balance calculation
- Printable invoice support

---

## Expense Management

- Record business expenses
- Categorize expenses
- Link expenses to products
- Expense analysis

---

## Reports

Generate detailed reports including:

- Revenue
- Costs
- Profit
- Product performance
- Expense summary
- Financial overview

---

# Authentication & Security

- Secure authentication
- Protected routes
- Server-side validation
- SQL injection protection
- Input validation
- Output sanitization
- Activity logging

---

# Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn/ui
- TanStack Table

## Backend

- Next.js API Routes
- Prisma ORM
- MySQL

## Authentication

- NextAuth.js

## Validation

- Zod

## PDF Generation

- PDFKit / React PDF

## Development

- Git
- npm
- ESLint
- Prettier

---

# Project Structure

```text
personal-business-dashboard/

├── app/
│   ├── dashboard/
│   ├── products/
│   ├── expenses/
│   ├── invoices/
│   ├── reports/
│   └── api/
│
├── components/
├── lib/
├── prisma/
├── public/
├── types/
├── hooks/
├── styles/
│
├── package.json
├── prisma.schema
└── README.md
```

---

# Getting Started

## Requirements

- Node.js 20+
- MySQL
- npm, pnpm, or yarn

---

## Clone Repository

```bash
git clone https://github.com/SOUH4IL-dev/Personal-Business-Dashboard.git
```

---

## Install Dependencies

```bash
npm install
```

---

## Environment Variables

Create a `.env` file in the project root.

Example:

```env
DATABASE_URL="mysql://root:password@localhost:3306/dashboard"

NEXTAUTH_SECRET=your_secret_key

NEXTAUTH_URL=http://localhost:3000
```

---

## Database

Run Prisma migrations:

```bash
npx prisma migrate dev
```

Generate Prisma Client:

```bash
npx prisma generate
```

(Optional)

```bash
npx prisma studio
```

---

## Run Development Server

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

# Roadmap

- Role-based permissions
- Multi-user support
- Business analytics
- Interactive charts
- Export to Excel
- REST API
- Email invoices
- Cloud deployment

---

# License

This project is intended for personal learning and portfolio purposes.