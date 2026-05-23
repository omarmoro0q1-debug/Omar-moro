import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function logAudit(action: string, entity: string, entity_id: string, before: any = null, after: any = null) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entity,
        entity_id,
        before: before ? JSON.stringify(before) : null,
        after: after ? JSON.stringify(after) : null
      }
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // ==========================================
  // CORE API: ENTITY ENGINE
  // ==========================================
  app.get("/api/health", (req, res) => {
    res.json({ status: "Organic Financial Construction OS running. MVP v0.1" });
  });

  // Create Entity
  app.post("/api/entities", async (req, res) => {
    try {
      const { name, phone, national_id, entity_code, type } = req.body;
      const entity = await prisma.entity.create({
        data: { name, phone, national_id, entity_code, type }
      });
      await logAudit("CREATE", "Entity", entity.id, null, entity);
      res.json(entity);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Batch Create Entities
  app.post("/api/entities/batch", async (req, res) => {
    try {
      const entitiesArray = req.body; // Expects an Array
      if (!Array.isArray(entitiesArray)) {
        return res.status(400).json({ error: "Batch data must be a JSON array" });
      }

      const createdList = [];
      for (const item of entitiesArray) {
        const { name, phone, national_id, entity_code, type, trust_level } = item;
        // Verify metadata is provided
        if (!name || !entity_code) {
          continue; // skip malformed
        }
        
        const entity = await prisma.entity.create({
          data: {
            name,
            phone: phone || null,
            national_id: national_id || null,
            entity_code,
            type: type || "partner",
            trust_level: trust_level !== undefined ? Number(trust_level) : undefined
          }
        });
        await logAudit("CREATE_BATCH", "Entity", entity.id, null, entity);
        createdList.push(entity);
      }
      res.json({ success: true, count: createdList.length, entities: createdList });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // List Entities
  app.get("/api/entities", async (req, res) => {
    const entities = await prisma.entity.findMany();
    res.json(entities);
  });

  // Create Project
  app.post("/api/projects", async (req, res) => {
    try {
      const { name, project_type, location } = req.body;
      const project = await prisma.project.create({
        data: { name, project_type, location }
      });
      await logAudit("CREATE", "Project", project.id, null, project);
      res.json(project);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // List Projects
  app.get("/api/projects", async (req, res) => {
    const projects = await prisma.project.findMany({
      include: {
        phases: true,
        units: true,
        roles: { include: { entity: true } }
      }
    });

    // Calculate phase costs (sum of positive BookEntries linked to the phase, which represent debits/expenses)
    const phaseEntries = await prisma.bookEntry.groupBy({
      by: ['phase_id'],
      _sum: { amount: true },
      // Optional: filtering for expenses
      // where: { book: { type: 'Expense' } }
      // But standard debit is positive, so let's just sum all.
    });

    const phaseCostMap: Record<string, number> = {};
    phaseEntries.forEach(entry => {
      if (entry.phase_id) {
        phaseCostMap[entry.phase_id] = Number(entry._sum.amount) || 0;
      }
    });

    const enrichedProjects = projects.map(p => ({
      ...p,
      phases: p.phases.map(ph => ({
        ...ph,
        current_cost: phaseCostMap[ph.id] || 0
      }))
    }));

    res.json(enrichedProjects);
  });

  // ==========================================
  // CORE API: PHASES, UNITS, ROLES
  // ==========================================
  
  // Create Phase
  app.post("/api/phases", async (req, res) => {
    try {
      const { project_id, name, phase_type } = req.body;
      const phase = await prisma.phase.create({
        data: { project_id, name, phase_type }
      });
      await logAudit("CREATE", "Phase", phase.id, null, phase);
      res.json(phase);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Create Unit
  app.post("/api/units", async (req, res) => {
    try {
      const { project_id, unit_code, unit_type, base_price } = req.body;
      const unit = await prisma.unit.create({
        data: { project_id, unit_code, unit_type, base_price: Number(base_price || 0) }
      });
      await logAudit("CREATE", "Unit", unit.id, null, unit);
      res.json(unit);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Assign Role
  app.post("/api/roles", async (req, res) => {
    try {
      const { entity_id, project_id, role, context } = req.body;
      const entityRole = await prisma.entityRole.create({
        data: { entity_id, project_id, role, context }
      });
      await logAudit("ASSIGN_ROLE", "EntityRole", entityRole.id, null, entityRole);
      res.json(entityRole);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // CORE API: LEDGER ENGINE
  // ==========================================

  // Create Book
  app.post("/api/books", async (req, res) => {
    try {
      const { name, type } = req.body;
      const book = await prisma.book.create({
        data: { name, type }
      });
      res.json(book);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // List Books
  app.get("/api/books", async (req, res) => {
    const books = await prisma.book.findMany();
    res.json(books);
  });

  // Record Transaction
  app.post("/api/ledger/transaction", async (req, res) => {
    const idempotencyKey = req.header('Idempotency-Key');
    if (!idempotencyKey) {
       return res.status(400).json({ error: "Missing Idempotency-Key header" });
    }

    try {
      // 1. Check Idempotency
      const existingKey = await prisma.idempotencyKey.findUnique({
        where: { key: idempotencyKey }
      });
      if (existingKey) {
        return res.status(409).json({ error: "Request is duplicate (Idempotency Key already processed)" });
      }

      const { entries, context_type, description, note, created_by } = req.body;

      // 2. Compute Balance (sum of amounts must be 0)
      const totalAmount = entries.reduce((sum: number, entry: any) => sum + Number(entry.amount), 0);
      
      // We allow minor epsilon for floating point in JS reduction, but we enforce it tightly
      if (Math.abs(totalAmount) > 0.001) {
        return res.status(400).json({ error: "Transaction not balanced. Sum of debit and credit must be zero." });
      }

      // 3. Execute Transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create Journal Entry
        const journalEntry = await tx.journalEntry.create({
          data: {
             context_type,
             description,
             note,
             created_by
          }
        });

        // Create Book Entries
        for (const entry of entries) {
           await tx.bookEntry.create({
              data: {
                 journal_entry_id: journalEntry.id,
                 book_id: entry.book_id,
                 amount: entry.amount,
                 entity_id: entry.entity_id,
                 project_id: entry.project_id,
                 phase_id: entry.phase_id,
                 unit_id: entry.unit_id
              }
           });
           
           // Update Book balance (simplified cached balance, though event sourcing relies on derived state)
           // We update it directly for quick dashboard queries
           await tx.book.update({
             where: { id: entry.book_id },
             data: {
               balance: {
                 increment: entry.amount
               }
             }
           });
        }

        // Register Idempotency
        await tx.idempotencyKey.create({
           data: { key: idempotencyKey }
        });

        return journalEntry;
      });

      await logAudit("POST_TRANSACTION", "JournalEntry", result.id, null, result);
      res.status(201).json({ message: "Transaction recorded successfully", journalEntry: result });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message || "Failed to record transaction" });
    }
  });

  // Get all Journal Entries
  app.get("/api/ledger/journals", async (req, res) => {
    const journals = await prisma.journalEntry.findMany({
       include: {
          entries: {
             include: {
                book: true,
                entity: true,
                project: true
             }
          }
       },
       orderBy: { createdAt: 'desc' }
    });
    res.json(journals);
  });

  // Get all Audit Logs
  app.get("/api/audit-logs", async (req, res) => {
    try {
      const logs = await prisma.auditLog.findMany({
        orderBy: { timestamp: "desc" },
        take: 200 // return latest 200 logs
      });
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Ledger Verification & Tamper Evidence Report
  app.get("/api/audit/verify", async (req, res) => {
    try {
      const issues: string[] = [];
      
      // 1. Check Global double-entry constraint (Sum of all entries must be exactly 0)
      const globalSumResult = await prisma.bookEntry.aggregate({
        _sum: { amount: true }
      });
      const globalSumDecimal = Number(globalSumResult._sum.amount || 0);
      if (Math.abs(globalSumDecimal) > 0.001) {
        issues.push(`Global Ledger imbalance detected: sum of all ledger lines is ${globalSumDecimal} (must be exactly 0).`);
      }

      // 2. Check individual Journal integrity
      const journalEntries = await prisma.journalEntry.findMany({
        include: { entries: true }
      });
      let unbalancedJournalsCount = 0;
      for (const j of journalEntries) {
        const jSum = j.entries.reduce((sum, e) => sum + Number(e.amount), 0);
        if (Math.abs(jSum) > 0.001) {
          unbalancedJournalsCount++;
          issues.push(`Unbalanced double-entry: Journal [ID: ${j.id.slice(0, 8)}] ("${j.context_type || 'Unspecified'}") has debits/credits imbalance of ${jSum.toFixed(2)}.`);
        }
      }

      // 3. Book cached balance verification vs transaction ledger lines
      const books = await prisma.book.findMany({
        include: { entries: true }
      });
      let bookMismatchCount = 0;
      for (const b of books) {
        const expectedSum = b.entries.reduce((sum, e) => sum + Number(e.amount), 0);
        const actualBalance = Number(b.balance);
        if (Math.abs(expectedSum - actualBalance) > 0.001) {
          bookMismatchCount++;
          issues.push(`Cached mismatch on Book '${b.name}': Cached balance (${actualBalance}) differs from sum of lines (${expectedSum.toFixed(2)}).`);
        }
      }

      const pristine = issues.length === 0;
      
      res.json({
        verifiedAt: new Date().toISOString(),
        balanced: pristine,
        issues,
        metrics: {
          totalJournalEntries: journalEntries.length,
          unbalancedJournalsCount,
          totalBooksCount: books.length,
          totalBooksMismatch: bookMismatchCount,
          globalSum: globalSumDecimal
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // DASHBOARD API
  // ==========================================
  app.get("/api/dashboard", async (req, res) => {
    try {
      const { from_date, to_date } = req.query;

      const entityCount = await prisma.entity.count();
      const projectCount = await prisma.project.count();
      
      const allBooks = await prisma.book.findMany();
      const bookTypeMap = new Map<string, string>();
      allBooks.forEach(b => bookTypeMap.set(b.id, b.type));
      
      const typeBalances: Record<string, number> = { Asset: 0, Liability: 0, Equity: 0, Revenue: 0, Expense: 0 };
      const prevTypeBalances: Record<string, number> = { Asset: 0, Liability: 0, Equity: 0, Revenue: 0, Expense: 0 };

      let dateFilter: any = {};
      let prevDateFilter: any = {};
      let isDateConstrained = false;

      if (from_date || to_date) {
        isDateConstrained = true;
        let fromDateObj: Date | undefined;
        let toDateObj: Date | undefined;

        if (from_date) {
           fromDateObj = new Date(from_date as string);
           dateFilter.gte = fromDateObj;
        }
        if (to_date) {
           toDateObj = new Date(to_date as string);
           toDateObj.setUTCHours(23, 59, 59, 999);
           dateFilter.lte = toDateObj;
        }

        // Calculate previous period
        if (fromDateObj && toDateObj) {
           const diff = toDateObj.getTime() - fromDateObj.getTime();
           const prevEnd = new Date(fromDateObj.getTime() - 1);
           const prevStart = new Date(prevEnd.getTime() - diff);
           prevDateFilter = { gte: prevStart, lte: prevEnd };
        } else if (fromDateObj) {
           prevDateFilter = { lt: fromDateObj };
        } else if (toDateObj) {
           // Not a great previous period if only toDate, but let's say toDate - 30 days
           const prevEnd = new Date(toDateObj.getTime());
           prevEnd.setUTCMonth(prevEnd.getUTCMonth() - 1);
           prevDateFilter = { lte: prevEnd };
        }

        const entriesAgg = await prisma.bookEntry.groupBy({
          by: ['book_id'],
          _sum: { amount: true },
          where: { journal_entry: { createdAt: dateFilter } }
        });

        entriesAgg.forEach(agg => {
          const bType = bookTypeMap.get(agg.book_id);
          if (bType && typeBalances[bType] !== undefined) {
             typeBalances[bType] += Math.abs(Number(agg._sum.amount || 0));
          }
        });

        // Prev period aggregation
        const prevEntriesAgg = await prisma.bookEntry.groupBy({
          by: ['book_id'],
          _sum: { amount: true },
          where: { journal_entry: { createdAt: prevDateFilter } }
        });

        prevEntriesAgg.forEach(agg => {
          const bType = bookTypeMap.get(agg.book_id);
          if (bType && prevTypeBalances[bType] !== undefined) {
             prevTypeBalances[bType] += Math.abs(Number(agg._sum.amount || 0));
          }
        });

      } else {
        allBooks.forEach(book => {
           const bal = Math.abs(Number(book.balance)); // raw representation
           if (typeBalances[book.type] !== undefined) {
              typeBalances[book.type] += bal;
           }
        });
      }

      let totalSystemAssets = typeBalances.Asset;
      let totalLiabilities = typeBalances.Liability;
      let totalRevenue = typeBalances.Revenue;

      // Project Data Aggregation
      const projects = await prisma.project.findMany({ include: { units: true } });
      let activeProjectTotalValue = 0;
      let activeProjectExpenses = 0;
      
      const projectChartData = [];

      for (const proj of projects) {
         let pValue = 0;
         proj.units.forEach(u => {
            pValue += Number(u.base_price || 0);
         });
         activeProjectTotalValue += pValue;

         // Get expenses associated with this project
         const pEntries = await prisma.bookEntry.aggregate({
            _sum: { amount: true },
            where: {
               project_id: proj.id,
               book: { type: 'Expense' },
               ...(isDateConstrained && { journal_entry: { createdAt: dateFilter } })
            }
         });
         const pExpense = Math.abs(Number(pEntries._sum?.amount || 0));
         activeProjectExpenses += pExpense;
         
         const pRevEntries = await prisma.bookEntry.aggregate({
            _sum: { amount: true },
            where: {
               project_id: proj.id,
               book: { type: 'Revenue' },
               ...(isDateConstrained && { journal_entry: { createdAt: dateFilter } })
            }
         });
         const pRevenue = Math.abs(Number(pRevEntries._sum?.amount || 0));

         projectChartData.push({
            name: proj.name,
            Revenue: pRevenue,
            Expense: pExpense,
            Value: pValue
         });
      }

      const progressPct = activeProjectTotalValue > 0 ? Math.min(100, Math.round((activeProjectExpenses / activeProjectTotalValue) * 100)) : 0;

      const chartData = [
         { name: 'Assets', value: typeBalances.Asset, fill: '#10b981' },
         { name: 'Liabilities', value: typeBalances.Liability, fill: '#ef4444' },
         { name: 'Equity', value: typeBalances.Equity, fill: '#8b5cf6' },
         { name: 'Revenue', value: typeBalances.Revenue, fill: '#3b82f6' },
         { name: 'Expense', value: typeBalances.Expense, fill: '#f59e0b' }
      ];

      res.json({
         entityCount,
         projectCount,
         totalSystemAssets,
         totalLiabilities,
         totalRevenue,
         chartData,
         projectChartData,
         projectSummary: {
            totalValue: activeProjectTotalValue,
            totalExpenses: activeProjectExpenses,
            progressPct
         },
         trends: isDateConstrained ? {
            Asset: typeBalances.Asset >= prevTypeBalances.Asset ? 'up' : 'down',
            Liability: typeBalances.Liability >= prevTypeBalances.Liability ? 'up' : 'down',
            Revenue: typeBalances.Revenue >= prevTypeBalances.Revenue ? 'up' : 'down',
            AssetPct: prevTypeBalances.Asset > 0 ? ((typeBalances.Asset - prevTypeBalances.Asset) / prevTypeBalances.Asset * 100).toFixed(1) : '0',
            RevenuePct: prevTypeBalances.Revenue > 0 ? ((typeBalances.Revenue - prevTypeBalances.Revenue) / prevTypeBalances.Revenue * 100).toFixed(1) : '0'
         } : null
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // ADVANCED REPORTS API
  // ==========================================

  // Trial Balance
  app.get("/api/reports/trial-balance", async (req, res) => {
    try {
      const { from_date, to_date } = req.query;
      const allBooks = await prisma.book.findMany({ orderBy: { type: 'asc' } });
      
      if (!from_date && !to_date) {
        return res.json(allBooks);
      }
      
      const dateFilter: any = {};
      if (from_date) dateFilter.gte = new Date(from_date as string);
      if (to_date) {
         const d = new Date(to_date as string);
         d.setUTCHours(23, 59, 59, 999);
         dateFilter.lte = d;
      }
      
      const entriesAgg = await prisma.bookEntry.groupBy({
        by: ['book_id'],
        _sum: { amount: true },
        where: { journal_entry: { createdAt: dateFilter } }
      });
      
      const aggMap = new Map();
      entriesAgg.forEach(e => aggMap.set(e.book_id, e._sum.amount));
      
      const resBooks = allBooks.map(b => ({
        ...b,
        balance: aggMap.get(b.id) || 0
      }));
      res.json(resBooks);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Entity Statement of Account
  app.get("/api/reports/entity-statement", async (req, res) => {
    try {
      const { entityId, from_date, to_date } = req.query;
      if (!entityId) return res.status(400).json({ error: "Missing entityId" });

      const dateFilter: any = {};
      if (from_date) dateFilter.gte = new Date(from_date as string);
      if (to_date) {
         const d = new Date(to_date as string);
         d.setUTCHours(23, 59, 59, 999);
         dateFilter.lte = d;
      }

      const entries = await prisma.bookEntry.findMany({
        where: { 
          entity_id: String(entityId),
          ...(Object.keys(dateFilter).length > 0 ? { journal_entry: { createdAt: dateFilter } } : {})
        },
        include: {
          journal_entry: true,
          book: true,
          project: true
        },
        orderBy: { journal_entry: { createdAt: 'asc' } }
      });

      const entity = await prisma.entity.findUnique({ where: { id: String(entityId) } });
      res.json({ entity, entries });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Project P&L (Profit & Loss)
  app.get("/api/reports/project-pnl", async (req, res) => {
    try {
      const { projectId, from_date, to_date } = req.query;
      if (!projectId) return res.status(400).json({ error: "Missing projectId" });

      const project = await prisma.project.findUnique({
        where: { id: String(projectId) },
        include: { phases: true, units: true }
      });

      if (!project) return res.status(404).json({ error: "Project not found" });

      const dateFilter: any = {};
      if (from_date) dateFilter.gte = new Date(from_date as string);
      if (to_date) {
         const d = new Date(to_date as string);
         d.setUTCHours(23, 59, 59, 999);
         dateFilter.lte = d;
      }

      const entries = await prisma.bookEntry.findMany({
        where: { 
          project_id: String(projectId),
          ...(Object.keys(dateFilter).length > 0 ? { journal_entry: { createdAt: dateFilter } } : {})
        },
        include: { book: true, phase: true, unit: true }
      });

      res.json({ project, entries });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // DOCUMENT AI (OCR & EXTRACTION)
  // ==========================================
  
  app.post("/api/documents/extract", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
         return res.status(500).json({ error: "Server is missing GEMINI_API_KEY. Cannot process Document AI." });
      }

      const { imageBase64, mimeType } = req.body;
      if (!imageBase64 || !mimeType) {
         return res.status(400).json({ error: "Missing imageBase64 or mimeType" });
      }
      
      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
         apiKey: process.env.GEMINI_API_KEY,
         httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: {
          parts: [
            { inlineData: { data: imageBase64.replace(/^data:image\/\w+;base64,/, ''), mimeType } },
            { text: "Extract invoice or receipt details. Focus on total amount, supplier/vendor name, date, and items/description." }
          ]
        },
        config: {
          systemInstruction: "You are an expert financial auditor extracting data from receipts and invoices. Always return clean, precise JSON data. Translate Arabic receipts to English descriptions if necessary. If a field is missing, return empty string.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              supplierName: { type: Type.STRING },
              invoiceDate: { type: Type.STRING },
              totalAmount: { type: Type.NUMBER },
              description: { type: Type.STRING }
            },
            required: ["supplierName", "totalAmount", "description"]
          }
        }
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json(data);
    } catch (err: any) {
      console.error("DocAI Error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Static assets in production, fallback to Vite middleware during development
  const distPath = path.join(process.cwd(), "dist");
  const shouldServeStatic = process.env.NODE_ENV === "production" || fs.existsSync(path.join(distPath, "index.html"));

  if (shouldServeStatic) {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
