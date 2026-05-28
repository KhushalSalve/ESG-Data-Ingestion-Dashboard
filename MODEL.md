# Phase 2: Data Modeling Rationale

## Database Schema Design (ESG Record)

Our foundational data model revolves around the concept of an **immutable source-of-truth log** combined with an **ever-evolving normalized state**.

### The `ESGRecord` Model

```typescript
export interface ESGRecord {
  id: string; // Unique primary key
  tenantId: string; // Enables multi-tenant SaaS architecture
  
  // Source Tracking
  sourceSystem: string; // e.g., 'SAP_IDOC', 'UTILITY_CSV', 'CONCUR_API'
  originalPayload: Record<string, any>; // JSONB column storing the exact untouched incoming data
  
  // Normalized Standard Data
  category: "Scope 1" | "Scope 2" | "Scope 3" | "Unknown";
  activityType: string;
  unit: string;
  value: number; // Normalized to baseline units (e.g., kWh for electricity)
  date: string; // ISO8601 standardized date
  
  // Analyst Workflow State
  status: "Pending" | "Approved" | "Rejected" | "Suspicious";
  suspicionReason?: string; // Populated by anomaly detection rules
  
  // Timestamps & Audit
  createdAt: string; 
  updatedAt: string;
  auditTrail: AuditEvent[]; // JSONB array of all interactions
}

export interface AuditEvent {
  timestamp: string;
  actor: string; // System or User ID
  action: string; // e.g., 'Ingestion', 'Approval', 'Flagged'
  details: string;
}
```

## Architectural Trade-offs & Approvals

1.  **JSONB for `originalPayload`:**
    *   *Why:* Each data source has wildly different columns (Meter IDs vs Plant Codes). Storing this in traditional normalized SQL columns would result in sparse tables and constant migrations. JSONB allows exact preservation of the ingested shape without schema friction.
    *   *Trade-off:* querying deeply nested JSON is slightly slower than querying indexed SQL columns, but we primarily query on normalized fields (`category`, `date`, `status`).

2.  **Audit Trail Array (vs Shadow Tables):**
    *   *Why:* A `jsonb` array on the row itself guarantees we pull the history inline. Shadow tables (`esg_record_history`) are purer from a DBA perspective but increase query join complexity for a simple dashboard viewing app.

3.  **Strict Normalization Pipeline vs "Fix it in the UI"**
    *   *Why:* We force volume/weight normalization *before* it hits the database `value` column. The UI should not be doing math to convert Gallons to Liters. The DB must hold the standardized numeric, while storing the native un-converted number in the `originalPayload` for tracing.

4.  **Multi-Tenancy**
    *   *Why:* Building an enterprise application requires scoping data by client safely. `tenantId` is included on every row to support simple row-level security or application-level segregation.
