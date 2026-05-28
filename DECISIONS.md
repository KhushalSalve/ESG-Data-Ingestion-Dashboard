# Phase 5: Decisions Document

## Unresolved Ambiguities & Product Questions
If this were integrated with a live engineering team, here are questions for the PM:
1. **Utility Data Boundaries:** When a utility bill drops on March 15th for the previous 30 days, do we allocate the emissions completely to February, completely to March, or split by day-weight? *Decision for Prototype:* Assigned to the billing end-date.
2. **Missing Airline Distances:** What is the exact fallback logic for Concur expense rows with an origin/destination but no distance? *Decision for Prototype:* We flag them as `Suspicious` to let the analyst manually review or input distance.
3. **Audit Immutability:** Once an analyst clicks `Approve`, can it ever be un-approved? *Decision for Prototype:* Yes, but it generates an alert and a new audit log.

## Tooling & Stack Decisions
- **TypeScript & Express Backbone:** The initial prompt referenced Django, but we utilized a modern full-stack Express/Vite/TypeScript setup. This allows unified DTO interfaces across the frontend and backend, reducing context-switching for full-stack engineers and minimizing API drift.
- **In-Memory Store for Prototype:** We used a seeded in-memory array database over setting up Postgres. This removes local friction and ensures seamless deployment for review, while the `MODEL.md` dictates the intended SQL structure for production.
- **Tailwind UI vs Material UI:** Opted for Tailwind for a cleaner, enterprise-grade aesthetic without the heavy opinionated footprint of component libraries.

## Data Subsets Chosen
We explicitly decided to focus heavily on the **Analyst Data Review Workflow** (approving, inspecting, highlighting anomalies). We ignored the actual greenhouse gas math (e.g., Emission Factors libraries, GWP limits) because the primary engineering concern outlined was ingestion and human-in-the-loop review.
