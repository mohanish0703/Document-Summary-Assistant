const fs = require('fs');
const path = require('path');

async function runE2ETests() {
  const baseUrl = 'http://localhost:3000';
  console.log(`\n========================================`);
  console.log(`🚀 STARTING END-TO-END VERIFICATION SUITE`);
  console.log(`Target: ${baseUrl}`);
  console.log(`========================================\n`);

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition, testName) {
    totalTests++;
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passedTests++;
    } else {
      console.error(`❌ FAIL: ${testName}`);
      process.exitCode = 1;
    }
  }

  // 1. Test Homepage
  console.log('--- 1. Testing Homepage (SSR/HTML) ---');
  try {
    const res = await fetch(`${baseUrl}/`);
    assert(res.status === 200, `Homepage returns HTTP 200 (Got ${res.status})`);
    const html = await res.text();
    assert(html.includes('Document Summary Assistant'), 'HTML contains "Document Summary Assistant" title');
    assert(html.includes('Upload your PDF or Image'), 'HTML contains upload dropzone');
  } catch (err) {
    assert(false, `Homepage fetch failed: ${err.message}`);
  }

  // 2. Test PDF Extraction API
  console.log('\n--- 2. Testing PDF Extraction API (/api/extract) ---');
  let extractedText = '';
  try {
    const pdfPath = path.join(__dirname, '..', 'samples', 'sample-healthcare-research.pdf');
    const fileBuffer = fs.readFileSync(pdfPath);
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    const formData = new FormData();
    formData.append('file', blob, 'sample-healthcare-research.pdf');

    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      body: formData,
    });

    assert(res.status === 200, `Extract API returns HTTP 200 (Got ${res.status})`);
    const data = await res.json();
    assert(data.success === true, 'Response has success: true');
    assert(data.metadata && data.metadata.name === 'sample-healthcare-research.pdf', 'Metadata preserves filename');
    assert(data.metadata.documentType === 'pdf', 'Metadata correctly identifies documentType as "pdf"');
    assert(data.extraction && data.extraction.wordCount > 50, `Extracted wordCount > 50 (Got ${data.extraction?.wordCount} words)`);
    assert(data.extraction.pageCount >= 1, `Page count >= 1 (Got ${data.extraction?.pageCount})`);
    assert(data.extraction.text.includes('ARTIFICIAL INTELLIGENCE IN HEALTHCARE SYSTEMS'), 'Extracted text contains header text');

    extractedText = data.extraction.text;
  } catch (err) {
    assert(false, `PDF extraction API test failed: ${err.message}`);
  }

  // 3. Test Summarization API - Short
  console.log('\n--- 3. Testing Summarization API (Short) ---');
  try {
    const res = await fetch(`${baseUrl}/api/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: extractedText,
        length: 'short',
      }),
    });

    assert(res.status === 200, `Summarize (Short) returns HTTP 200 (Got ${res.status})`);
    const data = await res.json();
    assert(data.success === true, 'Short summary generated successfully');
    assert(data.summary && data.summary.summary.length > 50, 'Short summary content exists');
    assert(Array.isArray(data.summary.keyPoints) && data.summary.keyPoints.length > 0, `Key Points array returned (Got ${data.summary?.keyPoints?.length} items)`);
    assert(Array.isArray(data.summary.mainIdeas) && data.summary.mainIdeas.length > 0, `Main Ideas array returned (Got ${data.summary?.mainIdeas?.length} items)`);
    assert(typeof data.summary.compressionRatio === 'number', `Compression ratio calculated: ${data.summary?.compressionRatio}% reduction`);
  } catch (err) {
    assert(false, `Summarize (Short) failed: ${err.message}`);
  }

  // 4. Test Summarization API - Medium
  console.log('\n--- 4. Testing Summarization API (Medium) ---');
  try {
    const res = await fetch(`${baseUrl}/api/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: extractedText,
        length: 'medium',
      }),
    });

    assert(res.status === 200, `Summarize (Medium) returns HTTP 200 (Got ${res.status})`);
    const data = await res.json();
    assert(data.success === true, 'Medium summary generated successfully');
    assert(data.summary && data.summary.summary.length > 100, 'Medium summary has comprehensive text');
    assert(data.summary.keyPoints.length >= 3, `Medium summary key points >= 3 (Got ${data.summary.keyPoints.length})`);
    assert(data.summary.mainIdeas.length >= 2, `Medium summary main ideas >= 2 (Got ${data.summary.mainIdeas.length})`);
  } catch (err) {
    assert(false, `Summarize (Medium) failed: ${err.message}`);
  }

  // 5. Test Summarization API - Long
  console.log('\n--- 5. Testing Summarization API (Long) ---');
  try {
    const res = await fetch(`${baseUrl}/api/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: extractedText,
        length: 'long',
      }),
    });

    assert(res.status === 200, `Summarize (Long) returns HTTP 200 (Got ${res.status})`);
    const data = await res.json();
    assert(data.success === true, 'Long summary generated successfully');
    assert(data.summary && data.summary.summary.length > 150, 'Long summary has detailed text');
    assert(data.summary.keyPoints.length >= 4, `Long summary key points >= 4 (Got ${data.summary.keyPoints.length})`);
    assert(data.summary.mainIdeas.length >= 3, `Long summary main ideas >= 3 (Got ${data.summary.mainIdeas.length})`);
  } catch (err) {
    assert(false, `Summarize (Long) failed: ${err.message}`);
  }

  // 6. Test Error Handling
  console.log('\n--- 6. Testing Error Handling & Edge Cases ---');
  try {
    // Missing file on /api/extract
    const emptyForm = new FormData();
    const res1 = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      body: emptyForm,
    });
    assert(res1.status === 400, `Missing file returns HTTP 400 (Got ${res1.status})`);
    const errData1 = await res1.json();
    assert(errData1.success === false && errData1.error.includes('No file was uploaded'), 'Clear non-technical error for missing file');

    // Empty text on /api/summarize
    const res2 = await fetch(`${baseUrl}/api/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '   ' }),
    });
    assert(res2.status === 400, `Empty text returns HTTP 400 (Got ${res2.status})`);
    const errData2 = await res2.json();
    assert(errData2.success === false && errData2.error.includes('No text content provided'), 'Clear non-technical error for empty text');
  } catch (err) {
    assert(false, `Error handling tests failed: ${err.message}`);
  }

  console.log(`\n========================================`);
  console.log(`RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log(`========================================\n`);

  if (passedTests === totalTests) {
    console.log('🎉 ALL END-TO-END TESTS PASSED WITH 100% SUCCESS!');
  } else {
    process.exit(1);
  }
}

runE2ETests().catch((err) => {
  console.error('Fatal E2E error:', err);
  process.exit(1);
});
