const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx");
const mongoose = require("mongoose");
const Result = require("../models/Result");
const { RESULT_STATUSES } = require("../models/Result");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_ROWS = 2000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TEMPLATE_HEADERS = ["StockCode", "WinnerName", "BidderEmail", "WinningBidUSD", "Status", "ResultDate", "Notes"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, callback) => {
    const name = file.originalname.toLowerCase();
    if (name.endsWith(".xlsx") || name.endsWith(".csv")) callback(null, true);
    else callback(new Error("ONLY_XLSX_CSV"));
  },
});

function normalizeKey(key) {
  return String(key).toLowerCase().replace(/[^a-z0-9]/g, "");
}

const HEADER_ALIASES = {
  stockcode: "stockCode",
  listingcode: "stockCode",
  lotcode: "stockCode",
  winnername: "winnerName",
  winner: "winnerName",
  bidderemail: "bidderEmail",
  email: "bidderEmail",
  winningbidusd: "winningBidUsd",
  winningbid: "winningBidUsd",
  winningrateusd: "winningBidUsd",
  amountusd: "winningBidUsd",
  status: "status",
  resultdate: "resultDate",
  date: "resultDate",
  notes: "notes",
  note: "notes",
};

function parseUsd(value) {
  if (typeof value === "number") return value;
  const text = String(value ?? "").trim().replace(/^\$/, "").replace(/,/g, "").replace(/\s*usd$/i, "");
  if (text === "") return NaN;
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

function parseDate(value) {
  if (value === undefined || value === null || value === "") return new Date();
  if (value instanceof Date) return value;
  const text = String(value).trim();
  const dayOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (dayOnly) return new Date(Number(dayOnly[1]), Number(dayOnly[2]) - 1, Number(dayOnly[3]), 12);
  return new Date(text);
}

function matchStatus(value) {
  const text = String(value ?? "").trim();
  if (!text) return "Awarded";
  return RESULT_STATUSES.find((status) => normalizeKey(status) === normalizeKey(text)) || null;
}

function checkResult(input) {
  const stockCode = String(input.stockCode ?? "").trim().toUpperCase();
  const winnerName = String(input.winnerName ?? "").trim();
  const bidderEmail = String(input.bidderEmail ?? "").trim().toLowerCase();
  const status = matchStatus(input.status);
  const resultDate = parseDate(input.resultDate);
  const notes = String(input.notes ?? "").trim();
  const rawBid = input.winningBidUsd;
  const winningBidUsd = rawBid === undefined || rawBid === null || rawBid === "" ? NaN : parseUsd(rawBid);

  if (!stockCode) return { error: "StockCode is required." };
  if (!status) return { error: `Status must be one of: ${RESULT_STATUSES.join(", ")}.` };
  if (bidderEmail && !EMAIL_PATTERN.test(bidderEmail)) return { error: "BidderEmail is not a valid email." };
  if (Number.isNaN(resultDate.getTime())) return { error: "ResultDate is not a valid date." };
  if (notes.length > 500) return { error: "Notes must be 500 characters or less." };

  if (status === "Awarded") {
    if (!winnerName) return { error: "WinnerName is required when Status is Awarded." };
    if (!(winningBidUsd > 0)) return { error: "WinningBidUSD must be a USD amount above $0." };
  } else if (!Number.isNaN(winningBidUsd) && winningBidUsd < 0) {
    return { error: "WinningBidUSD cannot be negative." };
  }

  return {
    value: {
      stockCode,
      winnerName,
      bidderEmail,
      winningBidUsd: Number.isNaN(winningBidUsd) ? 0 : Math.round(winningBidUsd * 100) / 100,
      status,
      resultDate,
      notes,
    },
  };
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const results = await Result.find().sort({ resultDate: -1, createdAt: -1 });
    res.json(results);
  } catch (error) {
    next(error);
  }
});

router.get("/template", requireAuth, requireAdmin, (req, res) => {
  const sample = ["STK-2001", "Northgate Trading", "buyer@example.com", 228, "Awarded", "2026-12-24", "Full lot awarded"];
  const sheet = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, sample]);
  sheet["!cols"] = [{ wch: 14 }, { wch: 24 }, { wch: 26 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 30 }];

  const help = XLSX.utils.aoa_to_sheet([
    ["Column", "Required", "Notes"],
    ["StockCode", "Yes", "Lot code, for example STK-2001"],
    ["WinnerName", "Yes for Awarded", "Buyer or company name"],
    ["BidderEmail", "No", "Winner's email"],
    ["WinningBidUSD", "Yes for Awarded", "USD amount only, for example 228 or 1250.50"],
    ["Status", "No", "Awarded (default), Closed or No Sale"],
    ["ResultDate", "No", "YYYY-MM-DD. Today is used if empty"],
    ["Notes", "No", "Up to 500 characters"],
  ]);
  help["!cols"] = [{ wch: 16 }, { wch: 18 }, { wch: 50 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Results");
  XLSX.utils.book_append_sheet(workbook, help, "Instructions");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", 'attachment; filename="results-template.xlsx"');
  res.send(buffer);
});

router.post("/upload", requireAuth, requireAdmin, upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please choose an .xlsx or .csv file to upload." });
    }

    let rows;
    try {
      const workbook = XLSX.read(req.file.buffer, { type: "buffer", cellDates: true });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "", raw: true });
    } catch {
      return res.status(400).json({ message: "The file could not be read. Use the downloaded template." });
    }

    if (rows.length === 0) {
      return res.status(400).json({ message: "The file has no result rows." });
    }
    if (rows.length > MAX_ROWS) {
      return res.status(400).json({ message: `Upload at most ${MAX_ROWS} rows at a time.` });
    }

    const headers = Object.keys(rows[0]).map(normalizeKey);
    if (!headers.some((h) => HEADER_ALIASES[h] === "stockCode")) {
      return res.status(400).json({ message: "Missing StockCode column. Use the downloaded template." });
    }

    const existing = await Result.find({}, { stockCode: 1 }).lean();
    const takenCodes = new Set(existing.map((r) => r.stockCode));
    const toInsert = [];
    const skippedRows = [];

    rows.forEach((row, index) => {
      const rowNumber = index + 2;
      const mapped = {};
      Object.keys(row).forEach((key) => {
        const field = HEADER_ALIASES[normalizeKey(key)];
        if (field) mapped[field] = row[key];
      });

      if (Object.values(mapped).every((value) => String(value).trim() === "")) return;

      const checked = checkResult(mapped);
      if (checked.error) {
        skippedRows.push({ row: rowNumber, stockCode: mapped.stockCode || "", reason: checked.error });
        return;
      }
      if (takenCodes.has(checked.value.stockCode)) {
        skippedRows.push({
          row: rowNumber,
          stockCode: checked.value.stockCode,
          reason: "This stock code already has a result. Delete the old one first.",
        });
        return;
      }

      takenCodes.add(checked.value.stockCode);
      toInsert.push({ ...checked.value, createdBy: req.user.id });
    });

    const inserted = toInsert.length > 0 ? await Result.insertMany(toInsert) : [];

    res.status(inserted.length > 0 ? 201 : 200).json({
      insertedCount: inserted.length,
      skippedCount: skippedRows.length,
      skippedRows,
      results: inserted,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const checked = checkResult(req.body || {});
    if (checked.error) {
      return res.status(400).json({ message: checked.error });
    }

    const duplicate = await Result.findOne({ stockCode: checked.value.stockCode });
    if (duplicate) {
      return res.status(409).json({ message: `${checked.value.stockCode} already has a result. Delete it first.` });
    }

    const result = await Result.create({ ...checked.value, createdBy: req.user.id });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid result id." });
    }

    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ message: "Result not found. It may already be deleted." });
    }

    res.json({ message: `Result for ${result.stockCode} deleted.`, id: req.params.id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
