import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Mock Data Types
export interface ESGRecord {
  id: string;
  tenantId: string;
  sourceSystem: string;
  originalPayload: any;
  category: "Scope 1" | "Scope 2" | "Scope 3" | "Unknown";
  activityType: string;
  unit: string;
  value: number;
  date: string;
  status: "Pending" | "Approved" | "Rejected" | "Suspicious";
  createdAt: string;
  updatedAt: string;
  suspicionReason?: string;
  auditTrail: AuditEvent[];
}

export interface AuditEvent {
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

// In-Memory DB
let db: ESGRecord[] = [];

function initDB() {
  db = [
    {
      id: "rec_001",
      tenantId: "t_acme",
      sourceSystem: "SAP_IDOC",
      originalPayload: { PLANT: "NY_01", FUEL_QTY: "250.5", UOM: "GAL", DATE: "20240115" },
      category: "Scope 1",
      activityType: "Stationary Combustion",
      unit: "Gallons",
      value: 250.5,
      date: "2024-01-15",
      status: "Approved",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditTrail: [
        { timestamp: new Date().toISOString(), actor: "System", action: "Ingestion", details: "Ingested from SAP" },
      ]
    },
    {
      id: "rec_002",
      tenantId: "t_acme",
      sourceSystem: "CONCUR_API",
      originalPayload: { EMP_ID: "E123", FROM: "JFK", TO: "LHR", CLASS: "Business", DATE: "2024-02-10" },
      category: "Scope 3",
      activityType: "Business Travel",
      unit: "km",
      value: 5555,
      date: "2024-02-10",
      status: "Suspicious",
      suspicionReason: "Unusually high distance for intra-company travel, please verify.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditTrail: [
        { timestamp: new Date().toISOString(), actor: "System", action: "Ingestion", details: "Ingested from Concur API" },
        { timestamp: new Date().toISOString(), actor: "System", action: "Flagged", details: "Anomaly detection flagged distance (> 5000km)" },
      ]
    },
    {
      id: "rec_003",
      tenantId: "t_acme",
      sourceSystem: "UTILITY_CSV",
      originalPayload: { meter_id: "Elec-778", KWH: "9000", period_end: "15-Mar-2024" },
      category: "Scope 2",
      activityType: "Purchased Electricity",
      unit: "kWh",
      value: 9000,
      date: "2024-03-15",
      status: "Pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      auditTrail: [
        { timestamp: new Date().toISOString(), actor: "System", action: "Ingestion", details: "Ingested from Utility CSV upload" },
      ]
    }
  ];
}

initDB();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/records", (req, res) => {
    const { status, source } = req.query;
    let records = [...db];
    
    if (status && status !== "All") {
      records = records.filter(r => r.status === status);
    }
    if (source && source !== "All") {
      records = records.filter(r => r.sourceSystem.includes(source as string));
    }

    res.json(records);
  });

  app.post("/api/records/:id/approve", (req, res) => {
    const record = db.find(r => r.id === req.params.id);
    if (!record) return res.status(404).json({ error: "Not found" });
    
    record.status = "Approved";
    record.updatedAt = new Date().toISOString();
    record.suspicionReason = undefined;
    record.auditTrail.push({
      timestamp: record.updatedAt,
      actor: "Analyst User",
      action: "Approval",
      details: "Analyst approved the record. Locked for audit."
    });
    res.json(record);
  });

  app.post("/api/records/:id/reject", (req, res) => {
    const record = db.find(r => r.id === req.params.id);
    if (!record) return res.status(404).json({ error: "Not found" });
    
    record.status = "Rejected";
    record.updatedAt = new Date().toISOString();
    record.auditTrail.push({
      timestamp: record.updatedAt,
      actor: "Analyst User",
      action: "Rejection",
      details: "Analyst rejected the record."
    });
    res.json(record);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
