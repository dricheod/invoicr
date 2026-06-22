"use client";
import { Invoice } from "./types";

const KEY = "invoicr_invoices";

export function loadInvoices(): Invoice[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveInvoice(invoice: Invoice): void {
  const all = loadInvoices();
  const idx = all.findIndex((i) => i.id === invoice.id);
  if (idx >= 0) all[idx] = invoice;
  else all.unshift(invoice);
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function deleteInvoice(id: string): void {
  const all = loadInvoices().filter((i) => i.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
}
