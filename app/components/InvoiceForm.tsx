"use client";
import { useCallback } from "react";
import { Invoice, LineItem, CURRENCIES } from "../lib/types";

interface Props {
  invoice: Invoice;
  onChange: (invoice: Invoice) => void;
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function InvoiceForm({ invoice, onChange }: Props) {
  const set = useCallback(
    (patch: Partial<Invoice>) => onChange({ ...invoice, ...patch }),
    [invoice, onChange]
  );

  const setFrom = (patch: Partial<Invoice["from"]>) =>
    set({ from: { ...invoice.from, ...patch } });

  const setTo = (patch: Partial<Invoice["to"]>) =>
    set({ to: { ...invoice.to, ...patch } });

  const updateItem = (id: string, patch: Partial<LineItem>) =>
    set({
      lineItems: invoice.lineItems.map((it) =>
        it.id === id ? { ...it, ...patch } : it
      ),
    });

  const addItem = () =>
    set({
      lineItems: [
        ...invoice.lineItems,
        { id: uid(), description: "", quantity: 1, rate: 0 },
      ],
    });

  const removeItem = (id: string) =>
    set({ lineItems: invoice.lineItems.filter((it) => it.id !== id) });

  const inputCls =
    "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white";

  return (
    <div className="space-y-6">
      {/* Meta */}
      <Section title="Invoice Details">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Invoice #">
            <input
              className={inputCls}
              value={invoice.invoiceNumber}
              onChange={(e) => set({ invoiceNumber: e.target.value })}
            />
          </Field>
          <Field label="Currency">
            <select
              className={inputCls}
              value={invoice.currency}
              onChange={(e) => set({ currency: e.target.value })}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Issue Date">
            <input
              type="date"
              className={inputCls}
              value={invoice.issueDate}
              onChange={(e) => set({ issueDate: e.target.value })}
            />
          </Field>
          <Field label="Due Date">
            <input
              type="date"
              className={inputCls}
              value={invoice.dueDate}
              onChange={(e) => set({ dueDate: e.target.value })}
            />
          </Field>
        </div>
      </Section>

      {/* From */}
      <Section title="From (You)">
        <div className="space-y-3">
          <Field label="Name / Business">
            <input className={inputCls} value={invoice.from.name} onChange={(e) => setFrom({ name: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputCls} type="email" value={invoice.from.email} onChange={(e) => setFrom({ email: e.target.value })} />
          </Field>
          <Field label="Address">
            <textarea className={inputCls} rows={2} value={invoice.from.address} onChange={(e) => setFrom({ address: e.target.value })} />
          </Field>
        </div>
      </Section>

      {/* To */}
      <Section title="Bill To (Client)">
        <div className="space-y-3">
          <Field label="Name / Business">
            <input className={inputCls} value={invoice.to.name} onChange={(e) => setTo({ name: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputCls} type="email" value={invoice.to.email} onChange={(e) => setTo({ email: e.target.value })} />
          </Field>
          <Field label="Address">
            <textarea className={inputCls} rows={2} value={invoice.to.address} onChange={(e) => setTo({ address: e.target.value })} />
          </Field>
        </div>
      </Section>

      {/* Line Items */}
      <Section title="Services / Products">
        <div className="space-y-3">
          {invoice.lineItems.map((item) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-5">
                <input
                  className={inputCls}
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <input
                  className={inputCls}
                  type="number"
                  min="0"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="col-span-4">
                <input
                  className={inputCls}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, { rate: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-lg font-bold"
                  title="Remove item"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={addItem}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1 mt-1"
          >
            + Add Line Item
          </button>
        </div>
      </Section>

      {/* Tax & Notes */}
      <Section title="Tax & Notes">
        <Field label="Tax Rate (%)">
          <input
            className={`${inputCls} w-32`}
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={invoice.taxRate}
            onChange={(e) => set({ taxRate: parseFloat(e.target.value) || 0 })}
          />
        </Field>
        <Field label="Notes / Payment Instructions">
          <textarea
            className={inputCls}
            rows={3}
            placeholder="Bank details, payment terms, thank-you note..."
            value={invoice.notes}
            onChange={(e) => set({ notes: e.target.value })}
          />
        </Field>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">{title}</h3>
      <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {children}
    </div>
  );
}
