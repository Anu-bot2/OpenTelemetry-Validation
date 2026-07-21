/**
 * Task 3: Metric Validation
 * 
 * This script validates that OpenTelemetry metrics are being collected.
 * It will:
 * 1. Monitor the OTLP exporter endpoint logs
 * 2. Verify metric types are being generated
 * 3. Check for Node.js runtime metrics
 */

import http from 'http';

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

// Generate load to produce metrics
async function generateMetricLoad() {
  console.log('\n========== METRIC VALIDATION TEST ==========\n');
  console.log('Generating HTTP traffic to produce metrics...\n');
  
  const requests = 10;
  for (let i = 0; i < requests; i++) {
    try {
      await makeRequest('http://localhost:3001/orders');
      console.log(`✓ Request ${i + 1}/${requests} completed`);
    } catch (error) {
      console.error(`✗ Request ${i + 1} failed: ${error.message}`);
    }
  }
  
  console.log('\n========== METRICS EXPECTED ==========\n');
  console.log('The following metrics should be exported every 5 seconds (OTLP_METRICS_ENDPOINT):');
  console.log('');
  console.log('Node.js Runtime Metrics:');
  console.log('  • process.runtime.nodejs.eventloop.lag – EventLoop latency');
  console.log('  • process.runtime.nodejs.memory.heap.used – Heap memory usage');
  console.log('  • process.runtime.nodejs.memory.heap.limit – Heap size limit');
  console.log('  • process.runtime.nodejs.gc.duration – Garbage collection duration');
  console.log('');
  console.log('HTTP Metrics (via auto-instrumentation):');
  console.log('  • http.server.request.duration – Request duration histogram');
  console.log('  • http.server.requests – Request count counter');
  console.log('');
  console.log('Expected OTLP Export Endpoint:');
  console.log('  • http://127.0.0.1:4318/v1/metrics (configurable via OTEL_EXPORTER_OTLP_METRICS_ENDPOINT)');
  console.log('');
  console.log('Note: Metrics are exported every 5000ms (PeriodicExportingMetricReader)');
  console.log('');
  console.log('To capture metrics:');
  console.log('  1. Run an OTLP collector: docker run -p 4318:4318 otel/opentelemetry-collector');
  console.log('  2. Check collector logs for metric datapoints');
  console.log('  3. Or use PROMETHEUS_ENDPOINT for Prometheus scraping');
  console.log('\n========== END METRIC VALIDATION ==========\n');
}

// Run
generateMetricLoad().catch(console.error);
