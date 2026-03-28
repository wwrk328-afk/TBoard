import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Google Sheets Auth
const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"]
});

const sheets = google.sheets({ version: "v4", auth });

async function getSheetData(spreadsheetId: string, range: string = "Sheet1!A:Z") {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    return response.data.values;
  } catch (error) {
    console.error(`Error fetching sheet ${spreadsheetId}:`, error);
    return null;
  }
}

// Data Normalization Helper
function normalizeData(rows: any[][]) {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((row) => {
    const obj: any = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
}

// API Routes
app.get("/api/market-data", async (req, res) => {
  const { timeframe } = req.query;
  let sheetId = "";

  switch (timeframe) {
    case "2h":
      sheetId = process.env.SHEET_ID_MACRO || "";
      break;
    case "30m":
      sheetId = process.env.SHEET_ID_MESO || "";
      break;
    case "3m":
      sheetId = process.env.SHEET_ID_MICRO || "";
      break;
    default:
      return res.status(400).json({ error: "Invalid timeframe" });
  }

  if (!sheetId) return res.status(500).json({ error: "Sheet ID not configured" });

  const rows = await getSheetData(sheetId);
  const data = normalizeData(rows || []);
  
  // Basic S/R calculation (mocked for now based on specification 4.3)
  // Identify price clusters where ClosePrice or OpenPrice repeats within a ±0.05% range
  const srLevels = calculateSRLevels(data);

  res.json({ data, srLevels });
});

function calculateSRLevels(data: any[]) {
  if (!data || data.length === 0) return [];
  const prices = data.map(d => parseFloat(d.ClosePrice || d.Close || 0)).filter(p => !isNaN(p));
  const clusters: { price: number; count: number }[] = [];
  const threshold = 0.0005; // 0.05%

  prices.forEach(price => {
    const existing = clusters.find(c => Math.abs(c.price - price) / price <= threshold);
    if (existing) {
      existing.count++;
    } else {
      clusters.push({ price, count: 1 });
    }
  });

  return clusters.sort((a, b) => b.count - a.count).slice(0, 5);
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
