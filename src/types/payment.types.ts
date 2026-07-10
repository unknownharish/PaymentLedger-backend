import type { TransactionType } from "../generated/prisma/enums.js";

export interface BasicPaymentType {
  first_name: string;
  last_name: string;
  email?: string;
  country?: string;
  address?: string;
  state?: string;
  city?: string;
  zip?: string;
  phone_number?: string;
  ip_address: string;
  amount: number;
  currency: string;
  order_id?: string;
}

export interface PaymentPayloadType extends BasicPaymentType {
  user_id: number;
  profile_id?: number;
  amount_in_usd: number;
  converted_amount?: number;
  request_api: number;
  transaction_type: number;
  transaction_id: string;
  redirect_url: string;
  card_number?: string;
  card_cvv?: string;
  card_expiry_month?: string;
  card_expiry_year?: string;
  card_type?: number;
  webhook_url?: string;
  status: number;
  message: string;
  payment_method?: string;
  payment_type: TransactionType;
  
}