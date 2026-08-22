const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const samplesDir = path.join(__dirname, '..', 'samples');
if (!fs.existsSync(samplesDir)) {
  fs.mkdirSync(samplesDir, { recursive: true });
}

async function generateSamplePdfs() {
  // Document 1: Healthcare AI Research Paper
  const pdfDoc1 = await PDFDocument.create();
  const timesRoman = await pdfDoc1.embedFont(StandardFonts.TimesRoman);
  const timesBold = await pdfDoc1.embedFont(StandardFonts.TimesRomanBold);

  const page1 = pdfDoc1.addPage([595.28, 841.89]); // A4
  const { width, height } = page1.getSize();

  page1.drawText('ARTIFICIAL INTELLIGENCE IN HEALTHCARE SYSTEMS', {
    x: 50,
    y: height - 60,
    size: 16,
    font: timesBold,
    color: rgb(0.1, 0.1, 0.2),
  });

  page1.drawText('Clinical Integration, Diagnostic Accuracy, and Ethical Governance Frameworks', {
    x: 50,
    y: height - 85,
    size: 11,
    font: timesRoman,
    color: rgb(0.3, 0.3, 0.4),
  });

  const bodyText1 = [
    'Abstract: Artificial intelligence (AI) and machine learning algorithms are rapidly transforming modern healthcare delivery. From early automated oncological screening to predictive patient triage in emergency departments, computational models demonstrate clinical efficacy comparable to human specialists.',
    '',
    '1. Introduction and Clinical Context:',
    'Modern diagnostic medicine generates vast amounts of unstructured multimodal data, including electronic health records (EHR), high-resolution radiological imaging, and continuous physiological telemetry. Traditional manual interpretation faces cognitive fatigue, subjective variability, and diagnostic latency. Deep convolutional neural networks (CNNs) provide continuous automated assistance. Recent multi-center trials show that AI-assisted mammography screening reduces radiologist reading workload by 44.3% while maintaining non-inferior cancer detection rates (sensitivity: 96.2%, specificity: 94.8%).',
    '',
    '2. Diagnostic Accuracy and Human-in-the-Loop Triaging:',
    'In computer-assisted pathology, whole-slide imaging algorithms detect micro-metastases in lymph nodes with higher consistency than manual inspection. In cardiology, automated electrocardiogram (ECG) anomaly detectors identify subtle structural arrhythmias hours prior to acute coronary events. Crucially, human-in-the-loop workflows consistently outperform autonomous AI or unaided clinicians acting in isolation. When radiologists collaborate with calibrated neural networks, diagnostic error rates drop by 28.5%.',
    '',
    '3. Ethical Challenges, Bias Mitigation, and Infrastructure:',
    'Algorithmic bias represents a critical vulnerability in clinical AI deployment. Models trained on homogeneous demographic cohorts frequently exhibit degraded performance on underrepresented populations. Mitigating these disparities necessitates diverse multi-institutional datasets and adversarial debiasing. Furthermore, compliance with patient privacy frameworks (HIPAA and GDPR) mandates federated learning architectures where raw patient records never leave local institutional firewalls.',
    '',
    'Conclusion: Symbiotic collaboration between clinicians and transparent machine intelligence ensures safe, equitable, and transformative patient outcomes across global healthcare infrastructures.'
  ];

  let yOffset = height - 120;
  for (const line of bodyText1) {
    if (line === '') {
      yOffset -= 10;
      continue;
    }
    const isHeading = line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('Abstract:') || line.startsWith('Conclusion:');
    
    // Simple text wrapping
    const words = line.split(' ');
    let currentLine = '';
    for (const word of words) {
      if ((currentLine + word).length > 75) {
        page1.drawText(currentLine, {
          x: 50,
          y: yOffset,
          size: isHeading ? 11 : 10,
          font: isHeading ? timesBold : timesRoman,
          color: rgb(0.15, 0.15, 0.15),
        });
        yOffset -= 15;
        currentLine = word + ' ';
      } else {
        currentLine += word + ' ';
      }
    }
    if (currentLine.trim()) {
      page1.drawText(currentLine, {
        x: 50,
        y: yOffset,
        size: isHeading ? 11 : 10,
        font: isHeading ? timesBold : timesRoman,
        color: rgb(0.15, 0.15, 0.15),
      });
      yOffset -= 18;
    }
  }

  const pdfBytes1 = await pdfDoc1.save();
  fs.writeFileSync(path.join(samplesDir, 'sample-healthcare-research.pdf'), pdfBytes1);

  // Document 2: Renewable Energy Transition Memo
  const pdfDoc2 = await PDFDocument.create();
  const fontHelvetica = await pdfDoc2.embedFont(StandardFonts.Helvetica);
  const fontHelveticaBold = await pdfDoc2.embedFont(StandardFonts.HelveticaBold);

  const page2 = pdfDoc2.addPage([595.28, 841.89]);
  const h2 = page2.getHeight();

  page2.drawText('EXECUTIVE MEMORANDUM: GLOBAL RENEWABLE ENERGY 2030', {
    x: 50,
    y: h2 - 60,
    size: 15,
    font: fontHelveticaBold,
    color: rgb(0.05, 0.3, 0.2),
  });

  const bodyText2 = [
    'TO: Executive Leadership Committee and Board of Directors',
    'FROM: Strategic Sustainability Taskforce',
    'SUBJECT: Capital Allocation, Grid Modernization, and Carbon Compliance',
    '',
    'Executive Summary: The global energy landscape is undergoing a structural transition driven by plummeting solar photovoltaic costs, rapid advancements in battery energy storage systems (BESS), and intensifying regulatory mandates. Decarbonizing industrial operations while sustaining baseline grid resilience requires a coordinated capital expenditure of $420M across three strategic pillars over the next five fiscal years.',
    '',
    '1. CAPEX Allocation & Capacity Expansion:',
    'Solar PV Deployment: Allocate 45% ($189M) to build 350MW of ground-mounted solar arrays across manufacturing hubs, lowering levelized cost of energy (LCOE) by 34%. Offshore and onshore wind agreements will offset seasonal solar intermittency. Battery energy storage systems (BESS) of 600MWh capacity will arbitrage peak energy pricing and provide 8-hour continuous emergency backup.',
    '',
    '2. Smart Grid Infrastructure & AI Load Balancing:',
    'Implementing automated load shedding and real-time power factor optimization across high-voltage substations prevents transformer overload. Machine learning predictive forecasting models synchronize manufacturing schedules with periods of peak solar and wind abundance, slashing peak tariff expenses by an estimated 22.8% annually.',
    '',
    '3. Regulatory Compliance & Carbon Credits:',
    'Anticipated tightening of Scope 1, 2, and 3 emissions disclosure rules necessitates automated greenhouse gas telemetry. Achieving 85% renewable self-sufficiency by 2028 insulates corporate operations from carbon border adjustment taxes and unlocks an estimated $18.5M in tradeable green certificates.'
  ];

  let yOffset2 = h2 - 100;
  for (const line of bodyText2) {
    if (line === '') {
      yOffset2 -= 10;
      continue;
    }
    const isHeading = line.startsWith('TO:') || line.startsWith('FROM:') || line.startsWith('SUBJECT:') || line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.');
    
    const words = line.split(' ');
    let currentLine = '';
    for (const word of words) {
      if ((currentLine + word).length > 70) {
        page2.drawText(currentLine, {
          x: 50,
          y: yOffset2,
          size: isHeading ? 10.5 : 9.5,
          font: isHeading ? fontHelveticaBold : fontHelvetica,
          color: rgb(0.15, 0.15, 0.15),
        });
        yOffset2 -= 15;
        currentLine = word + ' ';
      } else {
        currentLine += word + ' ';
      }
    }
    if (currentLine.trim()) {
      page2.drawText(currentLine, {
        x: 50,
        y: yOffset2,
        size: isHeading ? 10.5 : 9.5,
        font: isHeading ? fontHelveticaBold : fontHelvetica,
        color: rgb(0.15, 0.15, 0.15),
      });
      yOffset2 -= 18;
    }
  }

  const pdfBytes2 = await pdfDoc2.save();
  fs.writeFileSync(path.join(samplesDir, 'sample-renewable-energy.pdf'), pdfBytes2);

  console.log('✅ Generated standard compliant PDF sample files using pdf-lib in /samples!');
}

generateSamplePdfs().catch(console.error);
