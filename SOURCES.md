# Phase 1: Research & Mock Data Strategy

## Overview
This document outlines our data ingestion strategy for Phase 1. When integrating disparate sources into an ESG reporting system, handling data in its native, often messy format is crucial. We deliberately avoid assuming clean, ready-to-use CSVs for all integrations, as this rarely reflects reality.

## Source 1: SAP (Fuel & Procurement)
**Format Chosen:** SAP IDoc (Intermediate Document) in JSON/XML wrapping.
**Rationale:** While flat files are easier, mature enterprise clients will either push IDocs via webhooks or expose them via BAPIs for reliable, event-driven data transfer. IDocs capture deep transactional contexts.
**Real-World Messiness Handled:**
- **Inconsistent Units:** `MENGE` (Amount) may use units like `L`, `GAL`, `M3`. Our normalization engine will need to map these to standard volume units.
- **Obscure Plant Codes:** `WERKS` holds plant IDs (e.g., `1000`, `NA_01_EAST`). A separate master data mapping lookup will be necessary.
- **Rigid Date Formats:** SAP often defaults to `YYYYMMDD` without delimiters. 
**Breakage Risks in Production:** 
- New, unmapped plant codes being added in SAP without notifying the ESG team.
- IDoc structure versions updating when SAP is upgraded, breaking parsers.

## Source 2: Utility Data (Electricity)
**Format Chosen:** Heterogeneous CSV Uploads (Semi-Structured).
**Rationale:** Utility companies are notoriously fragmented. Very few offer clean APIs, and many still rely on EDI or manual CSV downloads from web portals. PDFs were considered, but usually, clients use an OCR service first before passing CSVs to an ingestion pipe.
**Real-World Messiness Handled:**
- **Non-Calendar Billing Periods:** Billing start/end dates will rarely land on the 1st or 30th (e.g. `15-Mar to 14-Apr`). This complicates monthly boundary allocation.
- **Different Date Formats:** `MM/DD/YY` vs `DD-MMM-YYYY`.
- **Tariff Codes:** Variations in tariffs dictate peak vs. off-peak emissions.
**Breakage Risks in Production:**
- Missing `Meter ID` columns or renamed headers when the utility portal updates.
- Zero-consumption bills marked mysteriously vs. actual missing data.

## Source 3: Corporate Travel (Concur)
**Format Chosen:** Concur JSON REST API.
**Rationale:** Most modern travel apps expose standard REST JSON APIs.
**Real-World Messiness Handled:**
- **Missing Distance:** Often, expense data only provides `Origin` and `Destination` (e.g., JFK to LHR), but not the physical distance. Our backend will likely need a distance calculation fallback (Haversine formula based on airport coordinates).
- **Cabin Classes:** Different emission factors apply per class (`Economy`, `First`), complicating the multiplication logic.
**Breakage Risks in Production:**
- API Rate limits when polling historical data.
- Charter flights or train expenses categorized mistakenly under 'Airfare' with obscure stop codes.

## Artifacts
- The simulated generator script has been added at `scripts/generate_mock_data.py`.
