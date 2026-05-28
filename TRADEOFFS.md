# Phase 5: Trade-offs Document

1. **Trade-off 1: No Live Database (Postgres/SQLite)**
   - *What we didn't build:* We skipped wiring up a live SQL database in favor of an in-memory datastore.
   - *Why:* The prototype’s goal is to demonstrate architectural thinking, API contracts, and UX usability for an analyst. Installing database adapters, managing migrations, and testing database container orchestration detracts from the core feature evaluation within a constraint timeline. The `MODEL.md` file sufficiently demonstrates database design competency.

2.  **Trade-off 2: Skipping the File Parsers / OCR**
    - *What we didn't build:* We did not build a heavy multi-part form uploader that cracks open CSVs, runs them through OCR, or strictly verifies SAP IDoc XML schemas.
    - *Why:* Ingestion scripts are notoriously brittle toys in prototype form. Instead, the backend API simulates what a mature parser *would* output (clean JSON ready for insertion). The Python script `generate_mock_data.py` proves our understanding of the shape of the data without building a fragile 500-line regex parser.

3.  **Trade-off 3: Omission of Complex RBAC (Role-Based Access Control)**
    - *What we didn't build:* No login screens, user session tokens, or permissions checking (e.g., verifying if the user is an `Admin` or an `Analyst`).
    - *Why:* Authentication is a solved problem usually outsourced to Auth0/Okta in modern SaaS, not hand-rolled in a weekend assignment. Building a fake login screen adds zero signal to an evaluator assessing data engineering and table UX design. We assume the dashboard is pre-authenticated.
