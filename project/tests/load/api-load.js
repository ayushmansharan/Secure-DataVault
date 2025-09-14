import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');

// Test configuration
export const options = {
  scenarios: {
    // Smoke test - basic functionality
    smoke: {
      executor: 'constant-vus',
      vus: 1,
      duration: '1m',
      tags: { test_type: 'smoke' },
    },
    
    // Load test - normal expected load
    load: {
      executor: 'constant-vus',
      vus: 50,
      duration: '5m',
      tags: { test_type: 'load' },
      startTime: '1m',
    },
    
    // Stress test - beyond normal capacity
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 100 },
        { duration: '5m', target: 100 },
        { duration: '2m', target: 200 },
        { duration: '5m', target: 200 },
        { duration: '2m', target: 300 },
        { duration: '5m', target: 300 },
        { duration: '2m', target: 400 },
        { duration: '5m', target: 400 },
        { duration: '10m', target: 0 },
      ],
      tags: { test_type: 'stress' },
      startTime: '6m',
    },
    
    // Spike test - sudden traffic spikes
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 100 },
        { duration: '1m', target: 100 },
        { duration: '10s', target: 1400 },
        { duration: '3m', target: 1400 },
        { duration: '10s', target: 100 },
        { duration: '3m', target: 100 },
        { duration: '10s', target: 0 },
      ],
      tags: { test_type: 'spike' },
      startTime: '26m',
    },
  },
  
  thresholds: {
    http_req_duration: ['p(99)<1500'], // 99% of requests under 1.5s
    http_req_failed: ['rate<0.1'], // <10% errors
    errors: ['rate<0.1'], // <10% errors
  },
};

// Test configuration
const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3001';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-jwt-token';

// Test data
const testUser = {
  id: 'test-user-123',
  email: 'test@datatrust.com',
};

const testVaultItem = {
  data: 'This is sensitive test data that needs to be encrypted',
  category: 'PERSONAL_INFO',
  classification: 'PII',
  metadata: {
    source: 'load-test',
    timestamp: new Date().toISOString(),
  },
};

// Helper functions
function authenticate() {
  const loginPayload = {
    email: testUser.email,
    password: 'test-password-123',
  };
  
  const response = http.post(`${BASE_URL}/auth/login`, JSON.stringify(loginPayload), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(response, {
    'authentication successful': (r) => r.status === 200,
    'received auth token': (r) => r.json('token') !== '',
  });
  
  return response.json('token') || AUTH_TOKEN;
}

function createVaultItem(token) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
  
  const response = http.post(
    `${BASE_URL}/vault`,
    JSON.stringify(testVaultItem),
    { headers }
  );
  
  const success = check(response, {
    'vault item created': (r) => r.status === 201,
    'response time acceptable': (r) => r.timings.duration < 2000,
    'has item id': (r) => r.json('id') !== undefined,
  });
  
  if (!success) {
    errorRate.add(1);
    console.error(`Failed to create vault item: ${response.status} ${response.body}`);
    return null;
  }
  
  return response.json('id');
}

function getVaultItems(token) {
  const headers = {
    Authorization: `Bearer ${token}`,
  };
  
  const response = http.get(`${BASE_URL}/vault?limit=10`, { headers });
  
  const success = check(response, {
    'vault items retrieved': (r) => r.status === 200,
    'response time acceptable': (r) => r.timings.duration < 1000,
    'has items array': (r) => Array.isArray(r.json('items')),
  });
  
  if (!success) {
    errorRate.add(1);
    console.error(`Failed to get vault items: ${response.status} ${response.body}`);
  }
  
  return response.json('items') || [];
}

function getVaultItem(token, itemId) {
  if (!itemId) return;
  
  const headers = {
    Authorization: `Bearer ${token}`,
  };
  
  const response = http.get(`${BASE_URL}/vault/${itemId}`, { headers });
  
  const success = check(response, {
    'vault item retrieved': (r) => r.status === 200,
    'response time acceptable': (r) => r.timings.duration < 1000,
    'has item data': (r) => r.json('id') === itemId,
  });
  
  if (!success) {
    errorRate.add(1);
    console.error(`Failed to get vault item: ${response.status} ${response.body}`);
  }
}

function updateVaultItem(token, itemId) {
  if (!itemId) return;
  
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
  
  const updatePayload = {
    metadata: {
      ...testVaultItem.metadata,
      updated: true,
      updatedAt: new Date().toISOString(),
    },
  };
  
  const response = http.put(
    `${BASE_URL}/vault/${itemId}`,
    JSON.stringify(updatePayload),
    { headers }
  );
  
  const success = check(response, {
    'vault item updated': (r) => r.status === 200,
    'response time acceptable': (r) => r.timings.duration < 1500,
  });
  
  if (!success) {
    errorRate.add(1);
    console.error(`Failed to update vault item: ${response.status} ${response.body}`);
  }
}

function deleteVaultItem(token, itemId) {
  if (!itemId) return;
  
  const headers = {
    Authorization: `Bearer ${token}`,
  };
  
  const response = http.del(`${BASE_URL}/vault/${itemId}`, null, { headers });
  
  const success = check(response, {
    'vault item deleted': (r) => r.status === 204,
    'response time acceptable': (r) => r.timings.duration < 1500,
  });
  
  if (!success) {
    errorRate.add(1);
    console.error(`Failed to delete vault item: ${response.status} ${response.body}`);
  }
}

function checkHealthEndpoints() {
  // Health check endpoints
  const endpoints = [
    `${BASE_URL}/health`,
    `${BASE_URL}/health/ready`,
    `${BASE_URL}/health/live`,
  ];
  
  endpoints.forEach(endpoint => {
    const response = http.get(endpoint);
    check(response, {
      [`${endpoint} is healthy`]: (r) => r.status === 200,
      [`${endpoint} responds quickly`]: (r) => r.timings.duration < 500,
    });
  });
}

// Main test scenario
export default function () {
  // Health checks
  checkHealthEndpoints();
  
  // Authentication
  const token = authenticate();
  
  if (!token) {
    console.error('Failed to authenticate, skipping vault operations');
    return;
  }
  
  // Vault operations
  const itemId = createVaultItem(token);
  sleep(0.5);
  
  getVaultItems(token);
  sleep(0.3);
  
  if (itemId) {
    getVaultItem(token, itemId);
    sleep(0.3);
    
    // Only update 30% of the time to simulate realistic usage
    if (Math.random() < 0.3) {
      updateVaultItem(token, itemId);
      sleep(0.5);
    }
    
    // Only delete 10% of the time to maintain data for other operations
    if (Math.random() < 0.1) {
      deleteVaultItem(token, itemId);
      sleep(0.3);
    }
  }
  
  // Random sleep between 1-3 seconds to simulate user behavior
  sleep(Math.random() * 2 + 1);
}

// Setup function - runs once at the beginning of the test
export function setup() {
  console.log(`Starting load test against ${BASE_URL}`);
  
  // Verify the API is accessible
  const response = http.get(`${BASE_URL}/health`);
  if (response.status !== 200) {
    throw new Error(`API not accessible: ${response.status} ${response.body}`);
  }
  
  return { baseUrl: BASE_URL };
}

// Teardown function - runs once at the end of the test
export function teardown(data) {
  console.log('Load test completed');
  console.log(`API base URL: ${data.baseUrl}`);
}