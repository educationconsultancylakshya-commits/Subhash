# SpecIQ — AI Spec Intelligence Platform

> An AI-assisted, low-code-friendly web platform to extract, validate, and manage structured product data from specification sheets (PDF, Word, images).

Built as a **ready-to-deploy web platform** you can host on GitHub Pages in under 5 minutes.
Redesigned end-to-end from the legacy Findability workflow — cleaner UX, project-based, source-evidence validation, Excel bulk import/export, confidence scoring, and Power BI-ready dataset export.

---

## 🚀 Live Demo

Deploy in 3 steps (see below), then open:
`https://<your-username>.github.io/spec-intelligence-platform/`

**Demo credentials** (pre-filled): any email + any password logs you in.

---

## ✨ Features

| Module | Capability |
|--------|------------|
| **Dashboard** | KPI cards, weekly extraction trend, recent projects, quick actions |
| **Projects** | Category-based projects (Fiber, Copper, Connectivity, Power, A/V) |
| **Attribute Studio** | Manual add + **Excel bulk upload** + synonyms + validation rules |
| **Spec Upload Center** | Drag-drop up to **30 files** (PDF/DOCX/PNG/JPG/TIFF) |
| **AI Processing Pipeline** | Visual 5-step pipeline with editable extraction prompt |
| **Validation Desk** | Side-by-side value + **source evidence** with confidence dots |
| **Results Hub** | Filter, search, export to **Excel / CSV / Power BI** |
| **Analytics** | Accuracy by category, confidence distribution, missing attrs |
| **Settings** | Integrations, roles, AI thresholds, notification rules |

---

## 🧱 Recommended Microsoft 365 Stack (Production Path)

| Layer | Tool |
|-------|------|
| **UI (this repo)** | React-style static web app hosted on GitHub Pages / Azure Static Web Apps |
| **Alternate UI (low-code)** | Power Apps Canvas App |
| **Storage** | SharePoint Document Library (spec files) + Dataverse (structured data) |
| **AI Extraction** | Azure AI Document Intelligence (OCR) + Azure OpenAI (GPT-4o) or **AI Builder** |
| **Automation** | Power Automate flows (ingest → OCR → GPT → validation queue) |
| **Reporting** | Power BI dataset + embedded reports |
| **Auth** | Microsoft Entra ID (Azure AD) |

---

## 🗺 Architecture (Data Flow)

```
 ┌──────────┐    ┌────────────┐    ┌─────────────────┐    ┌──────────────┐
 │  User    │──▶ │ React /    │──▶ │ SharePoint (raw │──▶ │ Doc Intel    │
 │ (Browser)│    │ Power Apps │    │ file storage)   │    │ (OCR)        │
 └──────────┘    └────────────┘    └─────────────────┘    └──────┬───────┘
       ▲                                                          │
       │                                                          ▼
       │            ┌───────────────┐    ┌───────────────┐    ┌──────────┐
       └────────────┤ Power BI /    │◀── │  Dataverse    │◀── │ Azure    │
                    │ Excel export  │    │  (Attributes, │    │ OpenAI   │
                    └───────────────┘    │  Extractions, │    │ (GPT-4o) │
                                         │  Validations) │    └──────────┘
                                         └──────┬────────┘
                                                │
                                                ▼
                                    ┌──────────────────────┐
                                    │ Power Automate flows │
                                    │ • Low-conf → Teams   │
                                    │ • Approved → Excel   │
                                    │ • Daily digest email │
                                    └──────────────────────┘
```

---

## 🗄 Data Model

### Table: `Projects`
| Field | Type |
|-------|------|
| ProjectID | GUID (PK) |
| ProjectName | Text |
| Category | Choice |
| Owner | Person |
| Status | Choice |
| CreatedOn | DateTime |

### Table: `Attributes`
| Field | Type |
|-------|------|
| AttributeID | GUID (PK) |
| ProjectID | Lookup → Projects |
| Name | Text |
| Type | Choice (String, Numeric, Numeric Range, Boolean, List) |
| Description | Text |
| Unit | Text |
| Required | Boolean |

### Table: `AllowedValues`
| Field | Type |
|-------|------|
| ValueID | GUID (PK) |
| AttributeID | Lookup → Attributes |
| Value | Text |

### Table: `SpecSheets`
| Field | Type |
|-------|------|
| FileID | GUID (PK) |
| ProjectID | Lookup |
| Brand | Text |
| FileName | Text |
| SharePointURL | URL |
| Pages | Number |
| Status | Choice |

### Table: `AIResults`
| Field | Type |
|-------|------|
| ResultID | GUID (PK) |
| FileID | Lookup |
| AttributeID | Lookup |
| ExtractedValue | Text |
| ConfidenceScore | Decimal (0-100) |
| SourceSnippet | Text |
| PageRef | Number |

### Table: `Validations`
| Field | Type |
|-------|------|
| ValidationID | GUID (PK) |
| ResultID | Lookup |
| Decision | Choice (Approved, Rejected, Flagged) |
| Reviewer | Person |
| Comments | Text |
| ReviewedOn | DateTime |

**Relationships:** Projects 1..* Attributes · Attributes 1..* AllowedValues · Projects 1..* SpecSheets · SpecSheets 1..* AIResults · AIResults 1..1 Validations

---

## 📥 Sample Excel Input Schema (Bulk Attribute Upload)

Download the template directly from the app: **Attribute Studio → Download Template**

| Attribute Name | Type | Description | Allowed Values | Unit | Required |
|----------------|------|-------------|----------------|------|----------|
| Fiber Type | List | Optical fiber classification | OS1\|OS2\|OM1\|OM2\|OM3\|OM4\|OM5 |  | Yes |
| Fiber Count | Numeric Range | Number of strands | 1-288 | strands | Yes |
| Connector Type | List | Terminating connector | LC\|SC\|ST\|FC\|MPO\|MTP |  | Yes |
| Voltage Rating | String | Max voltage per UL | 300 V\|600 V\|1000 V | V | Yes |
| Cable Diameter | Numeric | Outer diameter |  | mm | No |
| Made In USA | Boolean | TAA compliant | Yes\|No |  | No |

Rules:
- `Type` must be one of: **String, Numeric, Numeric Range, Boolean, List**
- `Allowed Values` pipe-separated (`|`)
- `Required` = Yes/No

---

## 🤖 AI Extraction Approach

**Recommended hybrid pipeline (production):**

1. **Ingest** — Files land in SharePoint via Power Automate trigger.
2. **OCR** — Azure AI Document Intelligence extracts text + tables + layout.
3. **Prompted extraction** — Azure OpenAI (GPT-4o) receives the attribute list + OCR text and returns strict JSON with a confidence score.
4. **Normalization** — Synonym dictionary maps OEM terms (e.g., *AWG* → *Conductor Size*).
5. **Confidence routing:**
   - `≥ 95%` → auto-approve
   - `70–94%` → reviewer queue
   - `< 70%` → specialist queue (Teams alert)
6. **Persist** → Dataverse.

**Low-code alternative:** Use **AI Builder** "Document Processing" model directly inside Power Automate. No custom code required.

---

## 🛠 Step-by-Step Implementation Plan

### Phase 1 — Prototype (this repo)
1. Fork this repository.
2. Enable GitHub Pages (Settings → Pages → Deploy from `main` branch).
3. Test with sample data (pre-seeded).

### Phase 2 — Microsoft 365 Foundation (Week 1–2)
1. Create a SharePoint site: **SpecIQ**.
2. Create document library: `SpecSheets`.
3. Create Dataverse tables per the schema above.
4. Configure Entra ID app registration.

### Phase 3 — AI Layer (Week 3–4)
1. Provision Azure Document Intelligence resource.
2. Provision Azure OpenAI (GPT-4o) resource.
3. Build Power Automate flow: `SpecSheet Uploaded → OCR → GPT → Save to Dataverse`.
4. Or: build AI Builder Document Processing model.

### Phase 4 — App (Week 5–6)
1. Rebuild the UI as a Power Apps Canvas App OR deploy this static app on Azure Static Web Apps.
2. Connect to Dataverse via native connector.
3. Add role-based access (Data Scientist, Specialist, Reviewer).

### Phase 5 — Reporting & Automation (Week 7)
1. Publish Power BI dataset off Dataverse.
2. Add Power Automate flows: Teams alerts, daily digest, low-confidence escalation.

### Phase 6 — Rollout (Week 8)
1. UAT with 1 product category (e.g., Fiber Pigtails).
2. Train reviewers on Validation Desk.
3. Expand to more categories.

---

## 📈 Scalability & Error Handling

| Concern | Approach |
|---------|----------|
| **Large batch (>30 files)** | Chunk into batches of 30; use Power Automate looping with concurrency = 5 |
| **OCR failures** | Retry policy in Power Automate (3 attempts, exponential backoff) |
| **GPT hallucinations** | Enforce JSON schema, require citation, use temperature = 0 |
| **Attribute drift** | Version attribute library; keep audit log per extraction |
| **PII / compliance** | Content filtering + Purview DLP policy on SharePoint site |
| **High volume** | Move to Azure Functions + Service Bus queue for >1000 files/day |
| **Reviewer bottleneck** | Auto-approve above threshold; specialist routing |

---

## 🎁 Advanced / Future Features

- ✅ **Synonym learning** — auto-learn new OEM terminology
- ✅ **Category learning** — remember typical attributes per category
- 🔜 **Multi-language OCR** (Spanish, French, Chinese spec sheets)
- 🔜 **Duplicate detection** across brands
- 🔜 **Web-scraping fallback** — pull spec from manufacturer site when PDF missing
- 🔜 **AI-generated product descriptions** for e-commerce
- 🔜 **API access** to feed downstream PIM / e-commerce systems

---

## 🖥 Deploy to GitHub Pages (3 steps)

```bash
# 1. Clone or fork
git clone https://github.com/<your-user>/spec-intelligence-platform.git
cd spec-intelligence-platform

# 2. (Optional) test locally
python -m http.server 8000
# open http://localhost:8000

# 3. Push to GitHub and enable Pages
git add . && git commit -m "Deploy SpecIQ"
git push origin main
# In repo Settings → Pages → Source: main branch → root
```

Your site is live at:
`https://<your-user>.github.io/spec-intelligence-platform/`

---

## 📂 File Structure

```
spec-intelligence-platform/
├── index.html          # Main SPA
├── css/
│   └── styles.css      # All styles
├── js/
│   ├── data.js         # Seed data + LocalStorage wrapper
│   └── app.js          # App logic (nav, CRUD, Excel, charts)
├── samples/
│   └── SpecIQ_Attribute_Template.xlsx
└── README.md
```

---

## 🧪 Try It

1. **Login** → any credentials work (demo mode).
2. **Dashboard** → view KPIs & recent projects.
3. **Attributes** → click **Bulk Upload** to import the sample template.
4. **Upload Specs** → attach a few PDFs.
5. **Run AI Extraction** → watch the pipeline animate.
6. **Validation Desk** → review AI values with source evidence.
7. **Results Hub** → export to **Excel** in one click.

---

## 📜 License

MIT — use, modify, and ship freely.

---

Built for **Findability.pro** · Powered by Microsoft 365 stack
