import { ExtractionResult, FileMetadata } from "./types";

export interface PreloadedSample {
  id: "research-pdf" | "tech-image" | "executive-memo";
  metadata: FileMetadata;
  extraction: ExtractionResult;
}

export const SAMPLE_DOCUMENTS: Record<string, PreloadedSample> = {
  "research-pdf": {
    id: "research-pdf",
    metadata: {
      name: "artificial_intelligence_in_healthcare_systems.pdf",
      size: 482100, // ~470 KB
      type: "application/pdf",
      documentType: "pdf",
    },
    extraction: {
      text: `ARTIFICIAL INTELLIGENCE IN HEALTHCARE SYSTEMS: CLINICAL INTEGRATION, DIAGNOSTIC ACCURACY, AND ETHICAL FRAMEWORKS

Abstract:
Artificial intelligence (AI) and machine learning algorithms are rapidly transforming modern healthcare delivery. From early automated oncological screening to predictive patient triage in emergency departments, computational models demonstrate clinical efficacy comparable to human specialists. However, seamless integration requires rigorous validation, privacy safeguards, and transparent governance. This paper examines clinical workflows, multimodal model accuracy, algorithmic bias, and continuous deployment standards in hospital networks.

1. Introduction and Clinical Context:
Modern diagnostic medicine generates vast amounts of unstructured multimodal data, including electronic health records (EHR), high-resolution radiological imaging, genomic sequences, and continuous physiological telemetry. Traditional manual interpretation faces cognitive fatigue, subjective variability, and diagnostic latency. Deep convolutional neural networks (CNNs) and vision-language foundation models provide continuous automated assistance. Recent multi-center trials show that AI-assisted mammography screening reduces radiologist reading workload by 44.3% while maintaining non-inferior cancer detection rates (sensitivity: 96.2%, specificity: 94.8%).

2. Diagnostic Accuracy and Multimodal Triaging:
Clinical efficacy varies significantly across medical subspecialties. In computer-assisted pathology, whole-slide imaging algorithms detect micro-metastases in lymph nodes with higher consistency than manual microscopic inspection. In cardiology, automated electrocardiogram (ECG) anomaly detectors identify subtle structural arrhythmias hours prior to overt acute coronary events. Crucially, human-in-the-loop (HITL) workflows consistently outperform autonomous AI or unaided clinicians acting in isolation. When radiologists collaborate with calibrated neural networks, diagnostic error rates drop by 28.5%.

3. Ethical Challenges, Bias Mitigation, and Regulatory Compliance:
Algorithmic bias represents a critical vulnerability in clinical AI deployment. Models trained on homogeneous demographic cohorts frequently exhibit degraded performance when evaluated on underrepresented ethnic, socio-economic, or pediatric populations. Mitigating these disparities necessitates diverse multi-institutional datasets, adversarial debiasing techniques, and stratified post-market surveillance. Furthermore, compliance with patient privacy frameworks (such as HIPAA in the United States and GDPR in the European Union) mandates federated learning architectures where raw patient records never leave local institutional firewalls.

4. Infrastructure and Deployment Paradigms:
Deploying production AI models within hospital IT environments requires sub-second latency, interoperability with HL7/FHIR protocols, and comprehensive audit logs. Cloud-edge hybrid topologies enable intensive batch model training in secure cloud environments while executing real-time bedside inference on low-power edge accelerators. Failure mode analysis must be embedded directly into clinical alert interfaces to prevent automation bias and clinician alert fatigue.

5. Conclusion:
The future of clinical AI lies in symbiotic collaboration between clinicians and transparent machine intelligence. Continued investment in prospective randomized controlled trials, bias auditing, and privacy-preserving distributed computation will ensure safe, equitable, and transformative patient outcomes across global healthcare infrastructures.`,
      pageCount: 4,
      wordCount: 421,
      characterCount: 3120,
      readingTimeMinutes: 2,
      isScanned: false,
      extractionMethod: "pdf-text",
    },
  },
  "tech-image": {
    id: "tech-image",
    metadata: {
      name: "cloud_native_microservices_architecture_diagram.png",
      size: 785200, // ~766 KB
      type: "image/png",
      documentType: "image",
    },
    extraction: {
      text: `CLOUD-NATIVE DISTRIBUTED ARCHITECTURE & RELIABILITY BLUEPRINT

1. INGRESS & EDGE GATEWAY LAYER
- Global Anycast DNS and Cloudflare CDN terminate external SSL/TLS traffic.
- Kubernetes Ingress Controllers route HTTPS requests with rate limiting, token verification, and DDoS protection.
- Web Application Firewall (WAF) inspects payload signatures and rejects malicious SQL injection and XSS vectors.

2. SERVICE MESH & MICROSERVICES BACKBONE
- Microservices are containerized with Docker and orchestrated across multi-zone Kubernetes clusters.
- Istio Service Mesh injects sidecar proxies to enforce mutual TLS (mTLS) encryption, circuit breaking, and traffic shadowing.
- gRPC protocol is utilized for low-latency, high-throughput inter-service communication using protocol buffers.
- Independent auto-scaling policies scale worker pods horizontally based on CPU utilization and incoming HTTP request queue depth.

3. EVENT-DRIVEN STREAMING & ASYNCHRONOUS PROCESSING
- Apache Kafka message brokers manage distributed event logs for financial transactions, user notifications, and analytics pipelines.
- Dead-letter queues (DLQ) isolate corrupted messages and trigger automated retry policies without stalling upstream pipelines.
- Background worker daemons consume streaming queues asynchronously, decoupling user-facing HTTP transactions from compute-heavy jobs.

4. MULTI-TIER DATA PERSISTENCE & CACHING
- Distributed PostgreSQL with read replicas handles ACID relational data with automated point-in-time recovery (PITR).
- Redis cluster provides sub-millisecond in-memory caching for active user sessions and hot database query results.
- ElasticSearch cluster powers real-time full-text indexing, fuzzy search, and audit telemetry.
- S3 Object Storage stores encrypted static media, document archives, and disaster recovery database snapshots.

5. OBSERVABILITY & ZERO-TRUST SECURITY
- Prometheus scrapes real-time metrics while Grafana provides unified latency, error rate, and throughput dashboards.
- OpenTelemetry distributed tracing propagates correlation IDs across all microservices to isolate latency bottlenecks.
- Centralized secrets management (HashiCorp Vault) rotates API tokens, database credentials, and cryptographic certificates every 30 days.`,
      pageCount: 1,
      wordCount: 304,
      characterCount: 2280,
      readingTimeMinutes: 2,
      warnings: [],
      extractionMethod: "ocr",
    },
  },
  "executive-memo": {
    id: "executive-memo",
    metadata: {
      name: "global_renewable_energy_transition_2030_brief.pdf",
      size: 320400, // ~312 KB
      type: "application/pdf",
      documentType: "pdf",
    },
    extraction: {
      text: `EXECUTIVE MEMORANDUM: GLOBAL RENEWABLE ENERGY TRANSITION ROADMAP (2025-2030)

TO: Executive Leadership Committee & Board of Directors
FROM: Strategic Technology & Sustainability Taskforce
DATE: Q3 Strategic Review
SUBJECT: Capital Allocation, Grid Modernization, and Zero-Carbon Infrastructure

EXECUTIVE SUMMARY:
The global energy landscape is undergoing an unprecedented structural transition driven by plummeting utility-scale solar photovoltaic (PV) costs, rapid advancements in lithium-iron-phosphate (LFP) battery energy storage systems (BESS), and intensifying regulatory mandates. Decarbonizing industrial operations while sustaining baseline manufacturing grid resilience requires a coordinated capital expenditure of $420M across three strategic pillars over the next five fiscal years.

1. CAPEX ALLOCATION & GENERATION CAPACITY:
- Solar PV Deployment: Allocate 45% ($189M) to build 350MW of ground-mounted solar arrays across manufacturing hubs, lowering levelized cost of energy (LCOE) by 34%.
- Offshore & Onshore Wind: Allocate 30% ($126M) for contracted power purchase agreements (PPAs) with tier-1 wind generation facilities to offset seasonal solar intermittency.
- Battery Energy Storage Systems (BESS): Allocate 25% ($105M) for 600MWh utility-scale grid batteries to arbitrage peak energy pricing and provide 8-hour continuous emergency backup.

2. SMART GRID INFRASTRUCTURE & LOAD BALANCING:
Intermittent renewable generation requires AI-assisted demand-response algorithms. Implementing automated load shedding and real-time power factor optimization across high-voltage substations will prevent transformer overload during peak cooling and production cycles. Machine learning predictive forecasting models will synchronize manufacturing schedules with periods of peak solar and wind abundance, slashing peak tariff expenses by an estimated 22.8% annually.

3. REGULATORY COMPLIANCE & CARBON CREDIT VALUATION:
Anticipated tightening of Scope 1, 2, and 3 emissions disclosure rules in the EU (CSRD) and North America necessitates automated, auditable greenhouse gas (GHG) telemetry. Achieving 85% renewable self-sufficiency by 2028 insulates corporate operations from carbon border adjustment taxes and unlocks an estimated $18.5M in tradeable green certificates.

4. RISK FACTORS & MITIGATION STRATEGIES:
- Supply Chain Bottlenecks: Rare earth mineral shortages and inverter lead times will be mitigated through multi-source vendor contracts and strategic buffer stocking.
- Grid Interconnection Delays: Direct co-location of BESS units adjacent to existing substation transformers bypasses regional grid queue bottlenecks by up to 18 months.

RECOMMENDATION:
Authorize immediate Phase 1 procurement and engineering rollout with a preliminary target of achieving 40% renewable energy independence by Q4 2026.`,
      pageCount: 3,
      wordCount: 388,
      characterCount: 2840,
      readingTimeMinutes: 2,
      isScanned: false,
      extractionMethod: "pdf-text",
    },
  },
};
