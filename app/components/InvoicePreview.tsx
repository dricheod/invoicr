"use client";
import { Invoice, calcSubtotal, calcTax, calcTotal, getCurrencySymbol } from "../lib/types";

interface Props {
  invoice: Invoice;
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

function fmt(val: number, symbol: string) {
  return `${symbol}${val.toFixed(2)}`;
}

export default function InvoicePreview({ invoice, previewRef }: Props) {
  const sym = getCurrencySymbol(invoice.currency);
  const subtotal = calcSubtotal(invoice.lineItems);
  const tax = calcTax(invoice.lineItems, invoice.taxRate);
  const total = calcTotal(invoice.lineItems, invoice.taxRate);

  return (
    <div
      ref={previewRef}
      id="invoice-preview"
      className="bg-white text-gray-800 p-10 max-w-3xl mx-auto shadow-lg rounded-lg print:shadow-none"
      style={{ fontFamily: "Inter, sans-serif", minHeight: "900px" }}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-4xl font-bold text-indigo-600 tracking-tight">INVOICE</h1>
          <p className="text-gray-500 mt-1 text-sm">#{invoice.invoiceNumber}</p>
        </div>
        <div className="text-right text-sm text-gray-600">
          <p><span className="font-semibold">Issue Date:</span> {invoice.issueDate}</p>
          <p><span className="font-semibold">Due Date:</span> {invoice.dueDate}</p>
        </div>
      </div>

      {/* From / To */}
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">From</p>
          <p className="font-semibold text-gray-800">{invoice.from.name || "—"}</p>
          <p className="text-sm text-gray-600">{invoice.from.email}</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.from.address}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Bill To</p>
          <p className="font-semibold text-gray-800">{invoice.to.name || "—"}</p>
          <p className="text-sm text-gray-600">{invoice.to.email}</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.to.address}</p>
        </div>
      </div>

      {/* Line Items */}
      <table className="w-full text-sm mb-6">
        <thead>
          <tr className="bg-indigo-50 text-indigo-700 text-left">
            <th className="py-3 px-4 rounded-tl-md">Description</th>
            <th className="py-3 px-4 text-right">Qty</th>
            <th className="py-3 px-4 text-right">Rate</th>
            <th className="py-3 px-4 text-right rounded-tr-md">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lineItems.map((item, i) => (
            <tr key={item.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
              <td className="py-3 px-4">{item.description || "—"}</td>
              <td className="py-3 px-4 text-right">{item.quantity}</td>
              <td className="py-3 px-4 text-right">{fmt(item.rate, sym)}</td>
              <td className="py-3 px-4 text-right font-medium">{fmt(item.quantity * item.rate, sym)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-64 text-sm space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{fmt(subtotal, sym)}</span>
          </div>
          {invoice.taxRate > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Tax ({invoice.taxRate}%)</span>
              <span>{fmt(tax, sym)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg text-gray-900 border-t pt-2">
            <span>Total</span>
            <span className="text-indigo-600">{fmt(total, sym)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div className="border-t pt-6">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Notes</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{invoice.notes}</p>
        </div>
      )}

      <div className="mt-10 text-center text-xs text-gray-400">
        Generated with Invoicr · invoicr.app
      </div>
    </div>
  );
}
