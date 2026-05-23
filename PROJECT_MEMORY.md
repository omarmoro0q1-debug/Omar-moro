# ORF-COS SYSTEM MEMORY (Core Architectural Brain)

## 1. VISION AND PURPOSE
The ORF-COS is aimed to be a "Miracle Software" - an absolute masterpiece of engineering for Real Estate Operations and Financial Management. It seamlessly unifies double-entry accounting, project management, entity (partner/contractor) tracking, and asset (units/phases) oversight. 
It is designed as a fully responsive Web Application to function natively across Windows, Android, iOS, and Linux.

## 2. TECHNOLOGY STACK
- **Backend:** Node.js, Express.js (REST API), Prisma ORM
- **Database:** SQLite (embedded, ACID compliant, easily portable)
- **Frontend:** React 18, Vite, TypeScript
- **Styling:** Tailwind CSS, Lucide Icons
- **Typography:** 'Inter' for reading and UI clarity, 'JetBrains Mono' for financial grids and numerical exactness.

## 3. DATA ARCHITECTURE (THE ONTOLOGY)
1.  **Books (Chart of Accounts):** The central nervous system for finance. Classifications include Asset, Liability, Equity, Revenue, Expense.
2.  **Entities:** Universal actors. They can be Partners (شريك), Contractors (مقاول), Suppliers (مورد), or Customers (عميل).
3.  **Projects:** The physical ventures. Can be Full Development, Finishing, Excavation, or Joint Ventures.
4.  **Phases (Cost Centers):** Time and cost boundaries within a project. Used to isolate expenses for specific parts of a build.
5.  **Units:** The physical salable assets (e.g., Apartment 101). They hold a base price and are directly linked to financial ledger lines for exact profitability tracking.
6.  **EntityRoles:** A many-to-many relationship tracking which Entity serves what function in which Project.
7.  **Journals & Lines:** Double-entry accounting core. Every single financial movement must balance (Debits = Credits). The lines map to Books, Entities, Projects, Phases, and Units simultaneously, establishing a hyper-dimensional financial reporting matrix.

## 4. ACCOMPLISHED MILESTONES (Current State)
- Fully initialized Prisma Database schema encompassing the complex relationships.
- Complete responsive UI App Shell with nested module routing.
- **Entities Directory:** CRUD operations for business actors.
- **Projects & Portfolio:** Advanced nested-table UI allowing creation of Projects, and their sub-components (Phases, Units, Roles).
- **Chart of Accounts:** Setup for ledger books.
- **Ledger Engine:** An intelligent multi-line Journal Entry UI capable of tying financial transactions directly to exact project phases and units.
- **UI/UX Design Language:** Strict adherence to high-contrast, professional, corporate modern aesthetics (`slate-900`, `indigo-600`, cleanly separated borders, soft shadows).

## 5. ROADMAP TO THE "MIRACLE" (Next Steps)
- **Phase 1: Reporting Engine Mastery**
  - Construct the "Advanced Reports" tab to parse the multi-dimensional Journal Lines. 
  - Build automatic Trial Balances.
  - Build "Statement of Account" per Entity (e.g., seeing exactly what a specific Contractor is owed across all projects).
  - Build "Project P&L" isolating the costs of specific phases vs. revenues of specific units.
- **Phase 2: Dashboard Visualization**
  - Implement dynamic charts (using tools like `recharts`) to present cash flow, liabilities, and project completion metrics comprehensively.
- **Phase 3: System Resilience & Validations**
  - Strict backend controls ensuring Journal Entries cannot be saved if Debits !== Credits.
  - Idempotency checks to prevent double-billing.
- **Phase 4: Document AI Connectivity**
  - Flesh out the Document Tab to support image uploads, mapping OCR text extractions (mocked or real API) directly into Journal formulation.
- **Phase 5: Mobile & Cross-Platform Perfection**
  - Audit all tables and grids to ensure horizontal scrollability and touch-target sizes for iPad/Android parity.

## 6. ENGINEER'S PLEDGE
We proceed with absolute patience, extreme attention to architectural purity, code modularity, and pixel-perfect design. We do not rush. We build a legacy system.
