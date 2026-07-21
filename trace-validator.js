import http from 'http';

// Test configuration
const BASE_URL = 'http://localhost:3001';
const ENDPOINTS = [
  { path: '/health', description: 'Health check' },
  { path: '/orders', description: 'Orders list (success)' },
  { path: '/orders?fail=true', description: 'Orders list (error)' }
];

// Helper to make HTTP request
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }));
    }).on('error', reject);
  });
}

// Trace validator
async function validateTraces() {
  console.log('\n========== TRACE VALIDATION TEST ==========\n');
  
  for (const endpoint of ENDPOINTS) {
    try {
      console.log(`Testing: ${endpoint.description}`);
      console.log(`URL: ${BASE_URL}${endpoint.path}`);
      
      const response = await makeRequest(`${BASE_URL}${endpoint.path}`);
      console.log(`Status: ${response.status}`);
      console.log(`Response: ${response.data}`);
      
      // In a real scenario, traces would be exported to an OTLP backend
      // For now, we're observing console logs from the server
      console.log('✓ Request completed (check server logs for trace_id and span_id)\n');
    } catch (error) {
      console.error(`✗ Error: ${error.message}\n`);
    }
  }
  
  console.log('========== END TRACE VALIDATION ==========\n');
}

// Run validation
validateTraces().catch(console.error);
