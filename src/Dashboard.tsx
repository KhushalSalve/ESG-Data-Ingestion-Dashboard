import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { AlertCircle, CheckCircle2, XCircle, Search, ShieldAlert, History } from "lucide-react";

interface Record {
  id: string;
  tenantId: string;
  sourceSystem: string;
  originalPayload: any;
  category: string;
  activityType: string;
  unit: string;
  value: number;
  date: string;
  status: "Pending" | "Approved" | "Rejected" | "Suspicious";
  createdAt: string;
  updatedAt: string;
  suspicionReason?: string;
  auditTrail: { timestamp: string; actor: string; action: string; details: string }[];
}

export default function Dashboard() {
  const [records, setRecords] = useState<Record[]>([]);
  const [filterSource, setFilterSource] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);

  const fetchRecords = async () => {
    try {
      const res = await fetch(`/api/records?source=${filterSource}&status=${filterStatus}`);
      const data = await res.json();
      setRecords(data);
      if (selectedRecord) {
        const updated = data.find((r: Record) => r.id === selectedRecord.id);
        if (updated) setSelectedRecord(updated);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [filterSource, filterStatus]);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    try {
      await fetch(`/api/records/${id}/${action}`, { method: "POST" });
      fetchRecords();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] text-[#1E293B] font-sans">
      <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-[#10B981] rounded-md flex items-center justify-center text-white font-bold">B</div>
          <h1 className="text-lg font-semibold tracking-tight">Breathe ESG <span className="text-[#64748B] font-normal">| Data Ingestion Prototype</span></h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-sm font-medium text-[#64748B]">Session: Analyst_Admin_01</div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#CBD5E1] rounded-full"></div>
            <div className="text-sm font-semibold">S. Malhotra</div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar / List View */}
        <div className="w-1/3 min-w-[320px] max-w-[400px] flex flex-col border-r border-[#E2E8F0] bg-white z-10 shadow-sm">
          <div className="p-6 border-b border-[#E2E8F0]">
            <h1 className="text-sm font-bold text-[#0F172A] mb-4 uppercase tracking-wider">Review Queue</h1>
            <div className="flex gap-3">
              <select
                className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
              >
                <option value="All">All Sources</option>
                <option value="SAP">SAP IDoc</option>
                <option value="CONCUR">Concur API</option>
                <option value="UTILITY">Utility CSV</option>
              </select>
              <select
                className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Suspicious">Suspicious</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {records.length === 0 ? (
              <div className="p-8 text-center text-[#94A3B8] text-sm">No records found matching filters.</div>
            ) : (
              <ul className="divide-y divide-[#F1F5F9]">
                {records.map((r) => (
                  <li
                    key={r.id}
                    onClick={() => setSelectedRecord(r)}
                    className={`p-5 cursor-pointer transition-colors hover:bg-slate-50 ${
                      selectedRecord?.id === r.id ? "bg-[#F8FAFC] border-l-4 border-[#2563EB]" : "border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-semibold text-sm text-[#1E293B]">{r.activityType}</div>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="text-[11px] text-[#64748B] flex items-center gap-2">
                      <span className="bg-[#F1F5F9] border border-[#E2E8F0] px-2 py-0.5 rounded text-[#1E293B] font-mono">{r.sourceSystem}</span>
                      <span>•</span>
                      <span>{format(new Date(r.date), "MMM d, yyyy")}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Detail / Review View */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          {selectedRecord ? (
            <div className="mx-auto max-w-4xl bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden flex flex-col h-fit min-h-full">
              <div className="p-6 md:p-8 border-b border-[#E2E8F0] bg-slate-50/50 flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F172A] flex items-center gap-3">
                    {selectedRecord.id}
                  </h2>
                  <div className="text-sm font-medium text-[#64748B] mt-2 flex items-center gap-2">
                    <span className="uppercase tracking-wider text-[10px] font-bold text-[#94A3B8]">Ingested On</span> {format(new Date(selectedRecord.createdAt), "PPpp")}
                  </div>
                </div>
                <StatusBadge status={selectedRecord.status} />
              </div>

              <div className="p-6 md:p-8 flex-1 flex flex-col">
                {selectedRecord.status === "Suspicious" && (
                  <div className="bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl p-4 flex items-start gap-3 mb-8">
                    <ShieldAlert className="w-5 h-5 text-[#B91C1C] flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-sm text-[#B91C1C] mb-1">Anomaly Detected</h3>
                      <p className="text-sm text-[#B91C1C]/90">{selectedRecord.suspicionReason}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <DataCard label="Normalized Value" value={`${selectedRecord.value} ${selectedRecord.unit}`} highlight />
                  <DataCard label="Category" value={selectedRecord.category} />
                  <DataCard label="Source System" value={selectedRecord.sourceSystem} />
                  <DataCard label="Activity Date" value={selectedRecord.date} />
                </div>

                <div className="mb-8">
                  <h3 className="uppercase tracking-wider text-[11px] font-bold text-[#94A3B8] mb-4">Original Ingested Payload</h3>
                  <pre className="bg-[#0F172A] text-slate-300 p-5 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed border border-[#1E293B]">
                    {JSON.stringify(selectedRecord.originalPayload, null, 2)}
                  </pre>
                </div>

                <div className="mb-8 flex-1">
                  <h3 className="uppercase tracking-wider text-[11px] font-bold text-[#94A3B8] mb-4 flex items-center gap-2">
                    <History className="w-4 h-4" /> Audit Trail
                  </h3>
                  <div className="space-y-4">
                    {selectedRecord.auditTrail.map((audit, idx) => (
                      <div key={idx} className="flex gap-4 text-sm relative">
                        <div className="w-24 text-[11px] text-[#94A3B8] font-mono shrink-0 pt-0.5">{format(new Date(audit.timestamp), "MMM d, HH:mm")}</div>
                        <div>
                          <span className="font-semibold text-[#1E293B] mr-2 text-xs uppercase tracking-wider">{audit.action}</span>
                          <span className="text-[#64748B]">{audit.details}</span>
                          <div className="text-[10px] text-[#94A3B8] mt-1 font-medium">Actor: {audit.actor}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-[#E2E8F0] bg-slate-50/50 flex gap-4 mt-auto">
                <button
                  onClick={() => handleAction(selectedRecord.id, "reject")}
                  disabled={selectedRecord.status === "Approved"}
                  className="flex-1 bg-white border border-[#E2E8F0] text-[#1E293B] py-3 rounded-lg text-sm font-semibold hover:bg-[#F1F5F9] hover:border-[#CBD5E1] transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  <XCircle className="w-4 h-4" /> Reject Row
                </button>
                <button
                  onClick={() => handleAction(selectedRecord.id, "approve")}
                  disabled={selectedRecord.status === "Approved"}
                  className="flex-1 bg-[#0F172A] text-white py-3 rounded-lg text-sm font-semibold hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve & Lock
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#94A3B8]">
              <Search className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-sm font-medium">Select a record from the queue to review.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]",
    Suspicious: "bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]",
    Approved: "bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${styles[status] || styles.Pending}`}>
      {status}
    </span>
  );
}

function DataCard({ label, value, highlight = false }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className={`p-5 rounded-xl border shadow-sm ${highlight ? "bg-white border-[#E2E8F0] ring-2 ring-[#2563EB]/10" : "bg-white border-[#E2E8F0]"}`}>
      <div className="text-xs text-[#64748B] mb-1 font-medium">{label}</div>
      <div className={`text-2xl font-bold ${highlight ? "text-[#2563EB]" : "text-[#1E293B]"}`}>{value}</div>
    </div>
  );
}
