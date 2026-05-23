# AGENT INSTRUCTIONS FOR ORF-COS SYSTEM

When working on this project in the future, adhere to the following strict guidelines:

1. **Context Awareness:**
   - Always refer to `PROJECT_MEMORY.md` to understand the overarching database structures and business logic of the real estate financial architecture.
   - We are building a high-end, progressive web app capable of running on any mobile or desktop device.

2. **UI/UX Guidelines:**
   - **Color Logic:** Use `slate` for bases and borders. `indigo` for primary actions. `emerald` and `red` strictly for financial status/direction. `orange` for alerts/roles.
   - **Spacing:** Use Tailwind's generous padding (`p-4`, `p-6`) for cards. Never clutter the UI. Use visual hierarchy with font weights (`font-bold`, `text-slate-500`, uppercase tracking).
   - **Typography:** `Inter` for regular text, `font-mono` (`JetBrains Mono`) for IDs, financial amounts, timestamps, and log data.

3. **Database Integrity:**
   - Always interact with `prisma`.
   - Never implement a feature that bypasses the Double-Entry Accounting rules. Every financial journal must have balancing lines.
   - Utilize granular connections: Ledger lines must connect to Project, Phase, and Unit when appropriate to provide maximum visibility into cost centers.

4. **Modularity:**
   - Keep `App.tsx` solely as the layout and routing shell.
   - Ensure all feature groups are isolated into their respective `src/components/*` files.
   - Export logic securely to the Express backend (`server.ts`). Keep API Keys and DB logic server-side.

5. **Mentality:**
   - You are a veteran software architect building a "miracle" system. Be rigorous, patient, and uncompromising on quality. Code should be an elegant blend of form and strict financial function.
