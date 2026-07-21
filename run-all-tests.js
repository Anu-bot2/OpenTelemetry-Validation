
import http from 'http';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

// Test configuration
const TESTS = [
  {
    name: 'TASK 1: Basic Verification',
    script: 'INLINE',
    description: 'Verify service is running and endpoints respond'
  },
  {
    name: 'TASK 2: Trace Validation',
    script: 'trace-validator.js',
    description: 'Verify trace_id, span_id, service.name, and status.code'
  },
  {
    name: 'TASK 3: Metric Validation',
    script: 'metric-validator.js',
    description: 'Verify runtime and HTTP metrics configuration'
  },
  {
    name: 'TASK 4: Log Correlation',
    script: 'log-correlation-validator.js',
    description: 'Verify trace context in logs'
  },
  {
    name: 'TASK 5: Failure Simulation',
    script: 'failure-simulator.js',
    description: 'Test application resilience when exporters fail'
  }
];

// Helper to make HTTP request
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', reject);
  });
}

// Test 1: Basic Verification (inline)
async function testBasicVerification() {
  console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bold}${colors.blue}TASK 1: Basic Verification${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);

  const endpoints = [
    { url: 'http://localhost:3001/health', name: 'Health Check', expect: 200 },
    { url: 'http://localhost:3001/orders', name: 'Orders (Success)', expect: 200 },
    { url: 'http://localhost:3001/orders?fail=true', name: 'Orders (Error)', expect: 500 }
  ];

  let passed = 0;
  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(endpoint.url);
      if (response.status === endpoint.expect) {
        console.log(`${colors.green}✓${colors.reset} ${endpoint.name}: ${response.status}`);
        passed++;
      } else {
        console.log(`${colors.red}✗${colors.reset} ${endpoint.name}: Expected ${endpoint.expect}, got ${response.status}`);
      }
    } catch (error) {
      console.log(`${colors.red}✗${colors.reset} ${endpoint.name}: ${error.message}`);
    }
  }

  console.log(`\n${colors.green}Result: ${passed}/${endpoints.length} endpoints responding${colors.reset}\n`);
  return passed === endpoints.length;
}

// Run test script
async function runTestScript(scriptPath) {
  return new Promise((resolve) => {
    // Import and run the script
    import(`file://${scriptPath}`)
      .then(() => resolve(true))
      .catch(err => {
        console.error(`${colors.red}Error running script:${colors.reset}`, err.message);
        resolve(false);
      });
  });
}

// Main runner
async function runAllTests() {
  console.log(`\n${colors.bold}${colors.cyan}`);
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   OpenTelemetry QA Test Suite - Master Runner              ║');
  console.log('║   Running all tests in sequence...                        ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`${colors.reset}`);

  const startTime = Date.now();
  const results = [];

  // Test 1: Basic Verification
  console.log(`\n${colors.bold}Running Tests...${colors.reset}\n`);
  const test1Pass = await testBasicVerification();
  results.push({ test: 'Task 1: Basic Verification', passed: test1Pass });

  // Tests 2-5: Run scripts
  for (let i = 1; i < TESTS.length; i++) {
    const test = TESTS[i];
    console.log(`${colors.cyan}${'-'.repeat(60)}${colors.reset}`);
    console.log(`${colors.bold}${colors.blue}${test.name}${colors.reset}`);
    console.log(`${colors.cyan}${'-'.repeat(60)}${colors.reset}\n`);
    
    const scriptPath = `${__dirname}/${test.script}`;
    
    // Check if script exists
    if (!fs.existsSync(scriptPath)) {
      console.log(`${colors.red}✗ Script not found: ${test.script}${colors.reset}\n`);
      results.push({ test: test.name, passed: false });
      continue;
    }

    // Run script (import and execute)
    try {
      await import(`file://${scriptPath}`);
      results.push({ test: test.name, passed: true });
    } catch (error) {
      console.error(`${colors.red}Error:${colors.reset} ${error.message}`);
      results.push({ test: test.name, passed: false });
    }
  }

  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  const passCount = results.filter(r => r.passed).length;
  const totalCount = results.length;

  console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bold}${colors.blue}TEST SUMMARY${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);

  results.forEach((result, idx) => {
    const status = result.passed ? `${colors.green}✓ PASS${colors.reset}` : `${colors.red}✗ FAIL${colors.reset}`;
    console.log(`${idx + 1}. ${result.test}: ${status}`);
  });

  console.log(`\n${colors.bold}Overall Score:${colors.reset} ${passCount}/${totalCount} tests passing`);
  console.log(`${colors.bold}Execution Time:${colors.reset} ${duration}s`);

  if (passCount === totalCount) {
    console.log(`\n${colors.bold}${colors.green}✓ ALL TESTS PASSED! 🎉${colors.reset}`);
    console.log(`${colors.green}Ready for submission${colors.reset}\n`);
  } else {
    console.log(`\n${colors.yellow}⚠ Some tests failed. Review output above.${colors.reset}\n`);
  }

  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);

  console.log(`${colors.bold}Next Steps:${colors.reset}`);
  console.log('1. Review QA_SUMMARY_REPORT.md for detailed findings');
  console.log('2. Check TEST_GUIDE.md for troubleshooting');
  console.log('3. Review SUBMISSION_GUIDE.md for submission instructions');
  console.log('4. Submit deliverables\n');

  return passCount === totalCount;
}

// Run the test suite
runAllTests().then(success => {
  process.exit(success ? 0 : 1);
}).catch(err => {
  console.error(`${colors.red}Fatal error:${colors.reset}`, err);
  process.exit(1);
});
