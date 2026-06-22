"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import InvoiceForm from "./components/InvoiceForm";
import InvoicePreview from "./components/InvoicePreview";
import { Invoice } from "./lib/types";
import { loadInvoices, saveInvoice, deleteInvoice } from "./lib/storage";

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function today() {
  return new Date().toISOString().split("T")[0];
}

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

function blankInvoice(): Invoice {
  return {
    id: uid(),
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    issueDate: today(),
    dueDate: daysFromNow(30),
    from: { name: "", email: "", address: "" },
    to: { name: "", email: "", address: "" },
    lineItems: [{ id: uid(), description: "", quantity: 1, rate: 0 }],
    taxRate: 0,
    notes: "",
    currency: "USD",
  };
}

export default function Home() {
  const [invoice, setInvoice] = useState<Invoice>(blankInvoice);
  const [saved, setSaved] = useState<Invoice[]>([]);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [downloading, setDownloading] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSaved(loadInvoices());
  }, []);

  const handleSave = useCallback(() => {
    saveInvoice(invoice);
    setSaved(loadInvoices());
    setSaveMsg("Saved!");
    setTimeout(() => setSaveMsg(""), 2000);
  }, [invoice]);

  const handleNew = () => {
    setInvoice(blankInvoice());
    setActiveTab("edit");
  };

  const handleLoad = (inv: Invoice) => {
    setInvoice(inv);
    setActiveTab("edit");
  };

  const handleDelete = (id: string) => {
    deleteInvoice(id);
    setSaved(loadInvoices());
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");
      const el = document.getElementById("invoice-preview");
      if (!el) return;
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`${invoice.invoiceNumber}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-indigo-600">Invoicr</span>
            <span className="text-gray-300">|</span>
            <span className="text-sm text-gray-500">Free invoice generator for freelancers</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleNew}
              className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              New Invoice
            </button>
            <button
              onClick={handleSave}
              className="text-sm px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {saveMsg || "Save"}
            </button>
            <button
              onClick={() => { handleSave(); setActiveTab("preview"); }}
              className="text-sm px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Preview
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar — saved invoices */}
        <aside className="w-56 flex-shrink-0 hidden lg:block">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Saved Invoices</h2>
            {saved.length === 0 && (
              <p className="text-xs text-gray-400">No invoices yet. Save one to start tracking.</p>
            )}
            <ul className="space-y-2">
              {saved.map((inv) => (
                <li key={inv.id} className="group flex items-center justify-between">
                  <button
                    onClick={() => handleLoad(inv)}
                    className="text-xs text-left text-gray-700 hover:text-indigo-600 truncate max-w-[120px]"
                  >
                    #{inv.invoiceNumber}
                    <span className="block text-gray-400 text-[10px]">{inv.to.name || "No client"}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(inv.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 text-sm ml-1"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {/* Tabs (mobile) */}
          <div className="flex border-b border-gray-200 mb-6 lg:hidden">
            {(["edit", "preview"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                  activeTab === tab
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Form */}
            <div className={activeTab === "preview" ? "hidden lg:block" : ""}>
              <InvoiceForm invoice={invoice} onChange={setInvoice} />
            </div>

            {/* Preview */}
            <div className={activeTab === "edit" ? "hidden lg:block" : ""}>
              <div className="sticky top-20">
                <div className="flex justify-end mb-3">
                  <button
                    onClick={handleDownloadPDF}
                    disabled={downloading}
                    className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors flex items-center gap-2"
                  >
                    {downloading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    )}
                    {downloading ? "Generating PDF..." : "Download PDF"}
                  </button>
                </div>
                <InvoicePreview invoice={invoice} previewRef={previewRef} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
