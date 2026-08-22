# 📄 Document Summary Assistant

A production-quality full-stack web application that allows users to upload **PDF documents** or **images (PNG, JPG, JPEG)**, extracts readable text with high-accuracy parsing and Optical Character Recognition (OCR), and generates structured, intelligent summaries across selectable detail tiers (**Short**, **Medium**, and **Long**).

---
## Live Demo

🔗 **Live Application:** https://document-summary-assistant-xi-eight.vercel.app/

## 📑 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Tech Stack](#3-tech-stack)
4. [Architecture Overview](#4-architecture-overview)
5. [Installation Instructions](#5-installation-instructions)
6. [Environment Variable Setup](#6-environment-variable-setup)
7. [How to Run Locally](#7-how-to-run-locally)
8. [How Summarization Works](#8-how-summarization-works)
9. [How PDF Extraction Works](#9-how-pdf-extraction-works)
10. [How OCR Works](#10-how-ocr-works)
11. [Known Limitations](#11-known-limitations)
12. [Deployment Instructions](#12-deployment-instructions)

---

## 1. Project Overview

**Document Summary Assistant** simplifies information synthesis from dense documents. Whether processing multi-page scientific papers, corporate annual reports, scanned memos, or system architecture diagrams, the application extracts the underlying text and produces:

- **Executive Summary:** Cohesive narrative synthesis tailored to the selected length.
- **Key Points:** Actionable, bulleted takeaways for rapid scanning.
- **Main Ideas:** Structured thematic concepts with categorized explanations.
- **Document Statistics:** Word counts, estimated reading time, and content compression ratios.

The project is built with clean architecture, zero client-side credential exposure, and a built-in semantic NLP fallback engine that guarantees complete functionality even without external API credentials.

---

## 2. Key Features

- **Multi-Format Ingestion:** Supports `.pdf`, `.png`, `.jpg`, `.jpeg`, and `.webp` with drag-and-drop and standard file browsing.
- **Robust Validation:** Real-time client- and server-side validation against corrupted, empty (0 bytes), unsupported, or oversized (>20MB) files.
- **Dual Extraction Pipeline:**
  - Modern server-side PDF text parser with scanned-document detection.
  - Optical Character Recognition (OCR) powered by Tesseract engine for images.
- **Selectable Summary Lengths:**
  - **Short (~100 words):** High-level overview covering only essential facts.
  - **Medium (~250 words):** Balanced summary covering major arguments and context.
  - **Long (~500 words):** Comprehensive synthesis preserving supporting evidence and technical nuances.
- **Structured 3-Tier Output:**
  - Executive Summary with compression metrics.
  - Key Points with one-click copy buttons for individual takeaways.
  - Main Ideas with category badges (e.g., *Methodology*, *Key Mechanism*, *Primary Focus*).
- **Export & Share:** Export summaries to **Markdown (`.md`)**, **Plain Text (`.txt`)**, or **JSON (`.json`)**, or copy complete reports to clipboard.
- **1-Click Preloaded Samples:** Evaluators can immediately test research papers, technical infographics, and executive memos with zero setup.
- **Zero-Setup Reliability:** Integrates Google Gemini API (`@google/genai`) on server routes while maintaining a high-performance built-in TextRank / TF-IDF NLP summarizer for offline or unconfigured environments.

---

## 3. Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 14 (App Router) | High-performance React server components & API routes |
| **Language** | TypeScript | Strict type-safety across client, models, and server handlers |
| **Styling** | Tailwind CSS | Clean, minimal, accessible design system |
| **Icons** | Lucide React | Consistent, lightweight SVG iconography |
| **PDF Extraction** | `unpdf` & `pdf-lib` | Universal, reliable PDF stream & text layer parsing |
| **Image OCR** | `tesseract.js` | WebAssembly-based optical character recognition |
| **AI Summarization** | Google GenAI SDK (`@google/genai`) | Gemini 2.5 Flash / 3.7 Flash structured synthesis |
| **Fallback Engine** | Custom Semantic NLP | Extractive TF-IDF & TextRank sentence graph scoring |

---

## 4. Architecture Overview

```
document-summary-assistant/
├── app/
│   ├── api/
│   │   ├── extract/
│   │   │   └── route.ts          # Multipart upload, PDF & OCR controller
│   │   └── summarize/
│   │       └── route.ts          # AI & Semantic NLP summarization controller
│   ├── globals.css               # Design system tokens and styles
│   ├── layout.tsx                # App root layout and metadata
│   └── page.tsx                  # Main state-machine UI controller
├── components/
│   ├── Header.tsx                # Navigation header & feature status
│   ├── UploadZone.tsx            # Drag & drop upload zone with validation
│   ├── FilePreviewCard.tsx       # File metadata, text inspection & length selector
│   ├── ProcessingState.tsx       # Multi-step progress tracker
│   ├── ResultsView.tsx           # Structured summaries, Key Points, & Export
│   ├── SampleDocumentLoader.tsx  # 1-click test document presets
│   └── ErrorAlert.tsx            # Accessible, user-friendly error banners
├── lib/
│   ├── ai-summarizer.ts          # Gemini SDK connector & prompt orchestration
│   ├── semantic-summarizer.ts    # TF-IDF & TextRank sentence ranking engine
│   ├── pdf-extractor.ts          # PDF parsing & scanned detection
│   ├── ocr-extractor.ts          # Tesseract OCR wrapper
│   ├── file-validator.ts         # Validation rules & size formatters
│   ├── sample-data.ts            # Pre-configured test documents
│   └── types.ts                  # Shared TypeScript interfaces
├── samples/                      # Standard PDF & image test documents
├── public/                       # Static web assets and samples
├── .env.example                  # Environment template
├── package.json                  # Dependencies & scripts
└── tsconfig.json                 # TypeScript configuration
```

### Request Flow

```mermaid
graph TD
    A[User Uploads File] --> B[Client Validation]
    B -->|Valid| C[POST /api/extract]
    B -->|Invalid| D[Show User-Friendly Error]
    C --> E{Document Type?}
    E -->|PDF| F[PDF Parser]
    E -->|Image| G[Tesseract OCR Engine]
    F --> H[Extracted Text & Metadata]
    G --> H
    H --> I[User Selects Length: Short / Medium / Long]
    I --> J[POST /api/summarize]
    J --> K{GEMINI_API_KEY set?}
    K -->|Yes| L[Gemini 2.5 Flash API]
    K -->|No / Error| M[Built-in Semantic NLP Engine]
    L --> N[Structured Results: Summary, Key Points, Main Ideas]
    M --> N
    N --> O[Render ResultsView & Export Options]
```

---

## 5. Installation Instructions

### Prerequisites

- **Node.js**: v18.17+ or v20+ or v22+
- **npm**: v9+ or v10+ (or yarn / pnpm)

### Steps

```bash
# 1. Clone or navigate to the project directory
cd document-summary-assistant

# 2. Install dependencies
npm install
```

---

## 6. Environment Variable Setup

The application works **100% out of the box** without any environment variables by utilizing its built-in semantic NLP summarizer.

To enable **Google Gemini LLM reasoning**:

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and add your Google Gemini API Key:
   ```env
   GEMINI_API_KEY=AIzaSyYourKeyHere...
   ```

*(Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/)).*

---

## 7. How to Run Locally

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Mode

```bash
# Build the application
npm run build

# Start the production server
npm run start
```

### Running Automated Test Suite

```bash
node scripts/test-e2e.js
```

---

## 8. How Summarization Works

The application employs a **two-tier summarization pipeline**:

### Tier 1: Gemini AI Reasoning Engine (when `GEMINI_API_KEY` is provided)

- Uses `@google/genai` with model `gemini-2.5-flash`.
- Uses temperature-controlled, schema-enforced JSON generation to produce:
  - Exact target word count ranges based on length selection.
  - Numbered list of standalone, high-salience **Key Points**.
  - Categorized **Main Ideas** linking concepts with explanatory takeaways.

### Tier 2: Built-in Semantic NLP Engine (Offline / Zero-Config Fallback)

- **Sentence Tokenization & Cleaning:** Sanitizes whitespace, normalizes contractions, and strips noise while preserving paragraph context.
- **TF-IDF & Term Importance Scoring:** Computes frequency distributions, penalizing common English stopwords while identifying high-information domain terms.
- **Position & Saliency Weighting:** Applies lead-bias (introductory thesis sentences) and conclusion-boost algorithms.
- **TextRank Graph Centrality:** Ranks sentences based on cross-sentence keyword sharing, picking central sentences while enforcing redundancy filters.
- **Concept Clustering:** Groups top-frequency keyword clusters into distinct **Main Ideas** with contextual category tagging.

---

## 9. How PDF Extraction Works

1. Incoming PDF binary buffers are processed through `unpdf` and standard PDF object stream decoders.
2. Character glyphs and text content streams are parsed across all pages.
3. Whitespace, carriage returns, and tabulations are cleaned and normalized.
4. **Scanned PDF Detection:** If the document has pages but averages under 10 words per page or contains zero text streams, the parser flags the document with an actionable alert recommending OCR image upload.

---

## 10. How OCR Works

1. Uploaded PNG, JPG, JPEG, and WebP images are routed to the Tesseract OCR engine worker.
2. The image is pre-processed and binarized to distinguish foreground text from background graphics.
3. Characters, words, and bounding lines are recognized.
4. Character counts, word counts, and confidence scores are calculated.
5. If confidence falls below 60%, a friendly advisory is provided indicating that minor character substitutions might have occurred.

---

## 11. Known Limitations

- **Handwritten Documents:** OCR accuracy is highest on printed digital documents, typography, and clear scans; handwriting recognition may vary.
- **Encrypted / Password-Protected PDFs:** Password-protected PDFs must be unlocked prior to uploading.
- **File Size Limit:** Capped at 20MB to ensure fast server processing and avoid browser timeouts.

---

## 12. Deployment Instructions

### Deploy to Vercel (Recommended)

1. Push the repository to GitHub.
2. Import the repository in [Vercel Dashboard](https://vercel.com).
3. (Optional) Add `GEMINI_API_KEY` under Environment Variables in the project settings.
4. Click **Deploy**. Vercel will automatically build and deploy the Next.js App Router application.

### Deploy with Docker / Node Server

```dockerfile
FROM node:20-alpine AS runner
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
```

---

## ⚖️ License

MIT License. Designed and engineered for the Software Engineering Technical Assessment.
