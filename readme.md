# Payment Ledger & Invoice Service

A small backend service built with **Node.js**, **Express**, **TypeScript**, **Prisma**, and **PostgreSQL** that demonstrates a simple invoice and double-entry payment ledger system.

---

## Tech Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod
- JWT Authentication

---

```npm install```

```npm run dev```



## Features

### Authentication

- User Registration
- User Login
- JWT Protected APIs

---

### Customer Management

- Create Customer
- Get All Customers
- Get Customer By Id
- Update Customer
- Delete Customer

Each customer belongs to the logged-in user.

---

### Invoice Management

- Create Invoice
- Create Invoice Line Items
- Update Invoice
- Delete Invoice
- Get Invoice Details
- Send Invoice

Invoice Status

- Draft
- Sent
- Paid
- Overdue

Invoices are always linked to a customer.

---

### Payment Processing

- Apply payment against an invoice
- Partial payments supported
- Prevent duplicate payment using `paymentReference`
- Prevent overpayment
- Automatically mark invoice as **PAID** once fully paid

Every successful payment automatically creates ledger entries.

---

### Double Entry Ledger

Each payment creates

- One Ledger Transaction
- One Debit Entry
- One Credit Entry

Example

```
Debit   Bank                  ₹5,000
Credit  Accounts Receivable   ₹5,000
```

Account balances are **never stored** in the database and are always derived from ledger entries.

---


## Api flow

Register
        │
        ▼
Accounts Created
        │
        ▼
Create Customer
        │
        ▼
Create Invoice
        │
        ▼
Invoice Items Created
        │
        ▼
Send Invoice
        │
        ▼
Customer Pays
        │
        ▼
POST /payments/webhook
        │
        ▼
Ledger Transaction
        │
        ▼
Debit Entry
        │
        ▼
Credit Entry
        │
        ▼
Invoice Paid
        │
        ▼
Account Balance Updated (Derived)



## Project Structure

```
src
│
├── config
├── middleware
├── modules
│   ├── Auth
│   ├── Customer
│   ├── Invoice
│   ├── Payment
│
├── routes
├── services
├── validation
├── utils
├── jobs
└── types
```

Each module contains its own

- Controller
- Routes
- Validation

to keep the project modular.

---

## Database Flow

```
User
 │
 ├── Accounts
 │
 ├── Customers
 │       │
 │       ▼
 │   Invoices
 │       │
 │       ▼
 │    Payments
 │       │
 │       ▼
 │ Ledger Transaction
 │       │
 │       ▼
 │ Ledger Entries
```

---

## API Endpoints

### Auth

| Method | Endpoint |
|---------|----------|
| POST | /user/auth/register |
| POST | /user/auth/login |

---

### Customers

| Method | Endpoint |
|---------|----------|
| GET | /user/customers |
| GET | /user/customers/:id |
| POST | /user/customers |
| PATCH | /user/customers/:id |
| DELETE | /user/customers/:id |

---

### Invoices

| Method | Endpoint |
|---------|----------|
| GET | /user/invoices |
| GET | /user/invoices/:id |
| POST | /user/invoices |
| PATCH | /user/invoices/:id |
| PATCH | /user/invoices/:id/send |
| DELETE | /user/invoices/:id |

---

### Payments

| Method | Endpoint |
|---------|----------|
| GET | /payments |
| GET | /payments/:id |
| POST | /payments/webhook |


