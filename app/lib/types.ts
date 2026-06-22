export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  from: {
    name: string;
    email: string;
    address: string;
  };
  to: {
    name: string;
    email: string;
    address: string;
  };
  lineItems: LineItem[];
  taxRate: number;
  notes: string;
  currency: string;
}

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "CAD", symbol: "CA$", label: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
];

export function getCurrencySymbol(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? "$";
}

export function calcSubtotal(items: LineItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
}

export function calcTax(items: LineItem[], taxRate: number): number {
  return calcSubtotal(items) * (taxRate / 100);
}

export function calcTotal(items: LineItem[], taxRate: number): number {
  return calcSubtotal(items) + calcTax(items, taxRate);
}
