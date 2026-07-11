import { AccountType } from "../generated/prisma/enums.js";

export const DEFAULT_ACCOUNTS = [
  {
    code: "1001",
    name: "BANK",
    type: AccountType.ASSET,
  },
  {
    code: "1002",
    name: "CASH",
    type: AccountType.ASSET,
  },
  {
    code: "1100",
    name: "ACCOUNTS_RECEIVABLE",
    type: AccountType.ASSET,
  },
  {
    code: "4000",
    name: "REVENUE",
    type: AccountType.REVENUE,
  },
  {
    code: "5001",
    name: "EXPENSE",
    type: AccountType.EXPENSE,
  },
] as const;


export const ACCOUNT_CODES = {
  BANK: "1001",
  CASH: "1002",
  ACCOUNTS_RECEIVABLE: "1100",
  REVENUE: "4000",
  EXPENSE: "5000",
} as const;