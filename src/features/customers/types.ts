export type Gender = "male" | "female" | "unknown";

export interface Customer {
  id: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
  cardNumber?: string | null;
  gender: Gender;
  birthDate?: string | null;
  groupId?: string | null;
  note?: string | null;
  totalSpent: string;
  salesCount: number;
  lastSaleAt?: string | null;
  isActive: boolean;
}

export interface CustomerGroup {
  id: string;
  name: string;
  description?: string | null;
  discountPercent: string;
  color?: string | null;
}

export type LoyaltyTxnType = "earn" | "spend" | "adjust" | "expire" | "refund_reverse";

export interface LoyaltyTransaction {
  id: string;
  customerId: string;
  type: LoyaltyTxnType;
  amount: string;
  balanceAfter: string;
  note?: string | null;
  createdAt: string;
}

export interface LoyaltyProgram {
  id: string;
  name: string;
  type: "cashback" | "discount_tier" | "punch_card";
  isActive: boolean;
  cashbackPercent: string;
  maxRedeemPercent: string;
  bonusExpiryDays?: number | null;
}
