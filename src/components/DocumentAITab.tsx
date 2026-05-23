import React, { useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  Search,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export function DocumentAITab() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractionResult, setExtractionResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    processFile(file);
  };

  const processFile = (file: File) => {
    setIsProcessing(true);
    setError("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const mimeType = file.type;

        const res = await fetch("/api/documents/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "An error occurred during extraction.");
        } else {
          setExtractionResult(data);
        }
      } catch (err: any) {
        setError(err.message || "Failed to extract document.");
      } finally {
        setIsProcessing(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-slate-900">
          Document Intelligence (OCR)
        </h2>
      </div>

      <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center space-y-4 shadow-sm animate-in fade-in">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 transition-colors ${isProcessing ? "bg-indigo-100 text-indigo-700" : "bg-indigo-50 text-indigo-600"}`}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <UploadCloud className="w-8 h-8" />
          )}
        </div>
        <h3 className="text-lg font-bold text-slate-800">
          {isProcessing
            ? "Analyzing with Gemini AI..."
            : "Upload Financial Document"}
        </h3>
        <p className="text-sm text-slate-500 max-w-md">
          Drag and drop invoices, contracts, or receipts here. The AI will
          extract the data and automatically map it to the Ledger Engine for
          journal entry formulation.
        </p>

        <input
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition disabled:opacity-50"
        >
          {isProcessing ? "Processing..." : "Select Document"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg font-medium text-sm">
          {error}
        </div>
      )}

      {extractionResult && (
        <div className="bg-white rounded-xl border border-emerald-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-emerald-50 border-b border-emerald-100 p-4 flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="font-bold">Extraction Successful</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 border border-slate-100 rounded-lg">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Recognized Supplier/Entity
                </p>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {extractionResult.supplierName || "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Document Date
                </p>
                <p className="text-lg font-bold text-slate-900 font-mono mt-1">
                  {extractionResult.invoiceDate || "No Date Detected"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Primary Value (Pre-tax/Total)
                </p>
                <p className="text-3xl font-bold text-slate-900 font-mono mt-1">
                  {extractionResult.totalAmount !== null
                    ? extractionResult.totalAmount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })
                    : "0.00"}{" "}
                  EGP
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Line Items / Description Summary
                </p>
                <p className="text-sm text-slate-700 mt-1.5 font-medium">
                  {extractionResult.description || "No description found."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium shadow-sm transition">
                Draft Journal Entry
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800">Recent Extractions</h3>
          </div>
          <div className="space-y-3">
            <div className="text-sm text-slate-500 p-4 bg-slate-50 border border-slate-100 rounded italic text-center">
              History is currently stored locally in session cache.
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800">
              Forensic Similarity Search
            </h3>
          </div>
          <div className="space-y-3">
            <input
              className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition text-sm"
              placeholder="Search extracted entities, amounts, contract clauses..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
