import { useState } from "react";
import { Download, Plus, Trash2, Upload, X } from "lucide-react";
import { formatUsd } from "../data/mockBiddingData.js";
import { formatDate, todayInputValue } from "../utils/formatDate.js";
import { resultStatusColors } from "../utils/resultStatus.js";

const emptyForm = {
  stockCode: "",
  winnerName: "",
  bidderEmail: "",
  winningBidUsd: "",
  status: "Awarded",
  resultDate: "",
  notes: "",
};

const inputClass = "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-emerald-600";

export default function ResultsAdminPanel({ results = [], onDownloadTemplate, onUpload, onAdd, onDelete }) {
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSummary, setUploadSummary] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [templateError, setTemplateError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...emptyForm, resultDate: todayInputValue() });
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [deletingId, setDeletingId] = useState("");
  const [tableError, setTableError] = useState("");

  const handleTemplate = async () => {
    setTemplateError("");
    const result = await onDownloadTemplate();
    if (result?.error) setTemplateError(result.error);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || isUploading) return;

    setIsUploading(true);
    setUploadError("");
    setUploadSummary(null);
    const result = await onUpload(file);
    setIsUploading(false);

    if (result.error) {
      setUploadError(result.error);
      return;
    }

    setUploadSummary(result.summary);
    setFile(null);
    setFileInputKey(fileInputKey + 1);
  };

  const updateField = (field, value) => setForm({ ...form, [field]: value });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    if (!form.stockCode.trim()) {
      setFormError("Stock code is required.");
      return;
    }
    if (form.status === "Awarded" && (!form.winnerName.trim() || !(Number(form.winningBidUsd) > 0))) {
      setFormError("Awarded results need a winner name and a winning bid above $0.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    const result = await onAdd({
      ...form,
      winningBidUsd: form.winningBidUsd === "" ? "" : Number(form.winningBidUsd),
    });
    setIsSaving(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    setForm({ ...emptyForm, resultDate: todayInputValue() });
    setShowForm(false);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete the result for ${item.stockCode}? Bidders will no longer see it.`)) return;
    setDeletingId(item.id);
    setTableError("");
    const result = await onDelete(item.id);
    setDeletingId("");
    if (result.error) setTableError(result.error);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-neutral-200 bg-white p-5">
        <h2 className="text-base font-semibold text-neutral-900">Results / Winners Management</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Bidders only see results you upload or add here. Nothing is published automatically from bids.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-neutral-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Step 1</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">Download the template</p>
            <p className="mt-1 text-xs text-neutral-500">Excel file with the right columns and one sample row.</p>
            <button
              onClick={handleTemplate}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              <Download className="h-4 w-4" /> Download Result Template
            </button>
            {templateError && <p className="mt-2 text-xs text-red-600">{templateError}</p>}
          </div>

          <form onSubmit={handleUpload} className="rounded-lg border border-neutral-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Step 2</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">Upload the filled file</p>
            <p className="mt-1 text-xs text-neutral-500">.xlsx or .csv, up to 5 MB.</p>
            <input
              key={fileInputKey}
              type="file"
              accept=".xlsx,.csv"
              onChange={(e) => setFile(e.target.files[0] || null)}
              className="mt-3 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-md file:border file:border-neutral-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium"
            />
            <button
              type="submit"
              disabled={!file || isUploading}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              <Upload className="h-4 w-4" /> {isUploading ? "Uploading..." : "Upload Results Excel"}
            </button>
          </form>

          <div className="rounded-lg border border-neutral-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Or</p>
            <p className="mt-1 text-sm font-semibold text-neutral-900">Add one result by hand</p>
            <p className="mt-1 text-xs text-neutral-500">For a single winner or a quick fix.</p>
            <button
              onClick={() => setShowForm(!showForm)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {showForm ? "Close Form" : "Add Result"}
            </button>
          </div>
        </div>

        {uploadError && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Upload failed: {uploadError}
          </p>
        )}

        {uploadSummary && (
          <div role="status" className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm">
            <p className="font-semibold text-neutral-900">
              <span className="text-emerald-700 tabular-nums">{uploadSummary.insertedCount}</span> results saved ·{" "}
              <span className={`tabular-nums ${uploadSummary.skippedCount > 0 ? "text-red-600" : "text-neutral-600"}`}>
                {uploadSummary.skippedCount}
              </span>{" "}
              rows skipped
            </p>
            {uploadSummary.skippedRows.length > 0 && (
              <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-neutral-700">
                {uploadSummary.skippedRows.map((row) => (
                  <li key={row.row}>
                    Row <span className="tabular-nums">{row.row}</span>
                    {row.stockCode ? ` (${row.stockCode})` : ""}: {row.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleAdd} className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
            <p className="text-sm font-semibold text-neutral-900">Add Result</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                placeholder="Stock code (e.g. STK-2001)"
                value={form.stockCode}
                onChange={(e) => updateField("stockCode", e.target.value)}
                className={inputClass}
              />
              <input
                placeholder="Winner name"
                value={form.winnerName}
                onChange={(e) => updateField("winnerName", e.target.value)}
                className={inputClass}
              />
              <input
                type="email"
                placeholder="Bidder email (optional)"
                value={form.bidderEmail}
                onChange={(e) => updateField("bidderEmail", e.target.value)}
                className={inputClass}
              />
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Winning bid (USD)"
                value={form.winningBidUsd}
                onChange={(e) => updateField("winningBidUsd", e.target.value)}
                className={inputClass + " tabular-nums"}
              />
              <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className={inputClass}>
                <option value="Awarded">Awarded</option>
                <option value="Closed">Closed</option>
                <option value="No Sale">No Sale</option>
              </select>
              <input
                type="date"
                value={form.resultDate}
                onChange={(e) => updateField("resultDate", e.target.value)}
                className={inputClass}
              />
            </div>
            <textarea
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              rows={2}
              maxLength={500}
              className={inputClass}
            />
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-neutral-300"
            >
              {isSaving ? "Saving..." : "Save Result"}
            </button>
          </form>
        )}
      </div>

      {tableError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {tableError}
        </p>
      )}

      <div className="max-h-[60vh] overflow-auto rounded-xl border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500 shadow-[0_1px_0_#e5e5e5]">
            <tr>
              <th className="px-4 py-3">Stock Code</th>
              <th className="px-4 py-3">Winner</th>
              <th className="px-4 py-3 text-right">Winning Bid (USD)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {results.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-neutral-500">
                  No results published yet. Download the template, fill it in and upload it.
                </td>
              </tr>
            )}
            {results.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-neutral-900">{item.stockCode}</td>
                <td className="px-4 py-3">
                  <p className="text-neutral-900">{item.winnerName || "—"}</p>
                  {item.bidderEmail && <p className="text-xs text-neutral-500">{item.bidderEmail}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                  {item.winningBidUsd > 0 ? formatUsd(item.winningBidUsd) : "—"}
                </td>
                <td className="px-4 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${resultStatusColors[item.status]}`}>
                    {item.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-neutral-600">{formatDate(item.resultDate)}</td>
                <td className="max-w-56 px-4 py-3 text-xs text-neutral-600">{item.notes || "—"}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {deletingId === item.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
