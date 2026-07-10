import { AccountType } from "../generated/prisma/enums.js";

export const DEFAULT_ACCOUNTS = [
  {
    code: "1001",
    name: "Bank",
    type: AccountType.ASSET,
  },
  {
    code: "1002",
    name: "Cash",
    type: AccountType.ASSET,
  },
  {
    code: "1003",
    name: "Accounts Receivable",
    type: AccountType.ASSET,
  },
  {
    code: "4001",
    name: "Revenue",
    type: AccountType.REVENUE,
  },
  {
    code: "5001",
    name: "Expense",
    type: AccountType.EXPENSE,
  },
] as const;