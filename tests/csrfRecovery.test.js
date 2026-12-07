import test from 'node:test';
import assert from 'node:assert';
import { apiClientRequest } from '../src/shared/api/apiClient.js';
import { csrfManager } from '../src/shared/api/csrfManager.js';
import { isCsrfErrorResponse } from '../src/shared/api/apiErrors.js';

// Helper to create mock responses
function createMockResponse({
  status = 200,
  statusText = 'OK',
  data = {},
  headers = {},
} = {}) {
  const serialized = typeof data === 'string' ? data : JSON.stringify(data);
  const respHeaders = new Headers({
    'Content-Type': 'application/json',
    ...headers,
  });

  return {
    status,
    statusText,
    ok: status >= 200 && status < 300,
    headers: respHeaders,
    text: async () => serialized,
    json: async () => (typeof data === 'string' ? JSON.parse(data) : data),
    blob: async () => new Blob([serialized]),
  };
}

test('CSRF Detection: isCsrfErrorResponse identifies CSRF failures vs permission rejections', () => {
  // 1. Ordinary permission 403 without CSRF indicator
  const permResp = { status: 403, statusText: 'Forbidden' };
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { message: 'Permission denied' }),
    false,
    'Ordinary permission error must not be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { message: 'No brand found for this user' }),
    false,
    'Brand connection 403 must not be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { error: 'Forbidden' }),
    false,
    'Generic 403 error must not be identified as CSRF'
  );

  // 2. Non-403 responses must never be CSRF failure
  assert.strictEqual(
    isCsrfErrorResponse({ status: 200 }, { message: 'CSRF token missing' }),
    false,
    'HTTP 200 must not be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse({ status: 401 }, { message: 'CSRF token missing' }),
    false,
    'HTTP 401 must not be identified as CSRF'
  );

  // 3. Genuine CSRF failures
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { message: 'CSRF token missing or invalid' }),
    true,
    'data.message containing csrf must be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { error: 'CSRF verification failed' }),
    true,
    'data.error containing csrf must be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { msg: 'Invalid CSRF token' }),
    true,
    'data.msg containing csrf must be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { detail: 'CSRF token expired' }),
    true,
    'data.detail containing csrf must be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, { code: 'CSRF_FAILED' }),
    true,
    'data.code containing csrf must be identified as CSRF'
  );
  assert.strictEqual(
    isCsrfErrorResponse(permResp, 'CSRF token required'),
    true,
    'String payload containing csrf must be identified as CSRF'
  );
});

test('Scenario 1: GET + 403 permission error -> No refresh', async () => {
  let refreshCalls = 0;
  let fetchCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    fetchCalls++;
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'new-token' },
      });
    }
    // Return 403 permission error for GET
    return createMockResponse({
      status: 403,
      data: { message: 'Permission denied: cannot access this resource' },
    });
  };

  try {
    csrfManager.setToken('initial-token');
    const result = await apiClientRequest('/test/get-resource', { method: 'GET' });

    assert.strictEqual(result.status, 403);
    assert.strictEqual(refreshCalls, 0, 'GET 403 must NEVER call CSRF refresh');
    assert.strictEqual(fetchCalls, 1, 'GET 403 must not retry');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 2: POST + CSRF 403 -> Refresh and retry once', async () => {
  let refreshCalls = 0;
  let postCalls = 0;
  let sentTokens = [];

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'refreshed-csrf-token-123' },
      });
    }

    postCalls++;
    const headers = new Headers(options.headers);
    sentTokens.push(headers.get('X-CSRF-Token'));

    // First attempt fails with CSRF 403
    if (postCalls === 1) {
      return createMockResponse({
        status: 403,
        data: { error: 'CSRF token missing or incorrect' },
      });
    }

    // Second attempt succeeds
    return createMockResponse({
      status: 201,
      data: { success: true },
    });
  };

  try {
    csrfManager.setToken('old-token');
    const result = await apiClientRequest('/test/create-item', {
      method: 'POST',
      body: { name: 'Item 1' },
      headers: { 'X-Custom-Header': 'keep-me' },
    });

    assert.strictEqual(result.status, 201, 'Retried request should succeed with status 201');
    assert.strictEqual(refreshCalls, 1, 'CSRF refresh should be invoked exactly once');
    assert.strictEqual(postCalls, 2, 'Original request should be attempted then retried once');
    assert.strictEqual(sentTokens[0], 'old-token', 'First attempt should use old token');
    assert.strictEqual(sentTokens[1], 'refreshed-csrf-token-123', 'Retried attempt should use refreshed token');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 3: POST + permission 403 -> No refresh', async () => {
  let refreshCalls = 0;
  let postCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'new-token' },
      });
    }

    postCalls++;
    // Returns ordinary permission 403
    return createMockResponse({
      status: 403,
      data: { message: 'You do not have permission to create this item' },
    });
  };

  try {
    csrfManager.setToken('valid-token');
    const result = await apiClientRequest('/test/create-restricted', {
      method: 'POST',
      body: { name: 'Restricted Item' },
    });

    assert.strictEqual(result.status, 403);
    assert.strictEqual(result.data.message, 'You do not have permission to create this item');
    assert.strictEqual(refreshCalls, 0, 'Permission 403 must NOT trigger CSRF refresh');
    assert.strictEqual(postCalls, 1, 'Permission 403 must not retry');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 4: PUT + CSRF 403 -> Refresh and retry once', async () => {
  let refreshCalls = 0;
  let putCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'token-put' },
      });
    }

    putCalls++;
    if (putCalls === 1) {
      return createMockResponse({
        status: 403,
        data: { message: 'CSRF verification failed' },
      });
    }
    return createMockResponse({ status: 200, data: { updated: true } });
  };

  try {
    csrfManager.setToken('old-put-token');
    const result = await apiClientRequest('/test/update-item/1', {
      method: 'PUT',
      body: { count: 5 },
    });

    assert.strictEqual(result.status, 200);
    assert.strictEqual(refreshCalls, 1);
    assert.strictEqual(putCalls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 5: PATCH + CSRF 403 -> Refresh and retry once', async () => {
  let refreshCalls = 0;
  let patchCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'token-patch' },
      });
    }

    patchCalls++;
    if (patchCalls === 1) {
      return createMockResponse({
        status: 403,
        data: { error: 'Invalid CSRF token' },
      });
    }
    return createMockResponse({ status: 200, data: { patched: true } });
  };

  try {
    csrfManager.setToken('old-patch-token');
    const result = await apiClientRequest('/test/patch-item/1', {
      method: 'PATCH',
      body: { status: 'active' },
    });

    assert.strictEqual(result.status, 200);
    assert.strictEqual(refreshCalls, 1);
    assert.strictEqual(patchCalls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 6: DELETE + CSRF 403 -> Refresh and retry once', async () => {
  let refreshCalls = 0;
  let deleteCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'token-delete' },
      });
    }

    deleteCalls++;
    if (deleteCalls === 1) {
      return createMockResponse({
        status: 403,
        data: { msg: 'CSRF token missing' },
      });
    }
    return createMockResponse({ status: 200, data: { deleted: true } });
  };

  try {
    csrfManager.setToken('old-delete-token');
    const result = await apiClientRequest('/test/delete-item/1', {
      method: 'DELETE',
    });

    assert.strictEqual(result.status, 200);
    assert.strictEqual(refreshCalls, 1);
    assert.strictEqual(deleteCalls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 7: Refresh failure -> Original 403 returned', async () => {
  let refreshCalls = 0;
  let postCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      // CSRF endpoint fails with HTTP 500
      return createMockResponse({
        status: 500,
        statusText: 'Internal Server Error',
        data: { error: 'Database unavailable' },
      });
    }

    postCalls++;
    return createMockResponse({
      status: 403,
      statusText: 'Forbidden',
      data: { error: 'CSRF token has expired' },
    });
  };

  try {
    csrfManager.setToken('stale-token');
    const result = await apiClientRequest('/test/submit', {
      method: 'POST',
      body: { data: 123 },
    });

    assert.strictEqual(result.status, 403, 'Must return original 403 status');
    assert.strictEqual(result.data.error, 'CSRF token has expired', 'Must preserve original error payload');
    assert.strictEqual(refreshCalls, 1, 'Must have attempted refresh once');
    assert.strictEqual(postCalls, 1, 'Must not retry if refresh failed');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 8: Retry returns 403 -> No second retry (prevents infinite loop)', async () => {
  let refreshCalls = 0;
  let postCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'new-token' },
      });
    }

    postCalls++;
    // Both first attempt and retry return CSRF 403
    return createMockResponse({
      status: 403,
      data: { error: 'CSRF token invalid again' },
    });
  };

  try {
    csrfManager.setToken('first-token');
    const result = await apiClientRequest('/test/stubborn-endpoint', {
      method: 'POST',
      body: { value: 'x' },
    });

    assert.strictEqual(result.status, 403, 'Must return 403 after retry fails');
    assert.strictEqual(refreshCalls, 1, 'Must refresh exactly once');
    assert.strictEqual(postCalls, 2, 'Must attempt first call and single retry (2 calls total, no 3rd call)');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 9: 5 concurrent CSRF failures -> One shared refresh request', async () => {
  let refreshCalls = 0;
  let postCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('/security/csrf')) {
      refreshCalls++;
      // Simulate small async network delay for refresh
      await new Promise((r) => setTimeout(r, 50));
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'shared-refreshed-token' },
      });
    }

    postCalls++;
    // First 5 calls fail with CSRF 403
    if (postCalls <= 5) {
      return createMockResponse({
        status: 403,
        data: { message: 'CSRF token expired' },
      });
    }

    // Retries succeed
    return createMockResponse({
      status: 200,
      data: { success: true },
    });
  };

  try {
    csrfManager.setToken('expired-shared-token');

    // Launch 5 concurrent mutating requests
    const promises = [
      apiClientRequest('/test/concurrent/1', { method: 'POST', body: { id: 1 } }),
      apiClientRequest('/test/concurrent/2', { method: 'POST', body: { id: 2 } }),
      apiClientRequest('/test/concurrent/3', { method: 'POST', body: { id: 3 } }),
      apiClientRequest('/test/concurrent/4', { method: 'POST', body: { id: 4 } }),
      apiClientRequest('/test/concurrent/5', { method: 'POST', body: { id: 5 } }),
    ];

    const results = await Promise.all(promises);

    for (const res of results) {
      assert.strictEqual(res.status, 200, 'All 5 concurrent requests should ultimately succeed');
    }

    assert.strictEqual(refreshCalls, 1, 'Only 1 shared CSRF refresh request should be made for all 5 concurrent requests');
    assert.strictEqual(postCalls, 10, '5 initial requests + 5 retried requests = 10 total requests');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Scenario 10: Request options and headers preservation on retry', async () => {
  let capturedOptions = null;
  let postCalls = 0;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (url.includes('/security/csrf')) {
      return createMockResponse({
        status: 200,
        data: { csrf_token: 'preserved-token-456' },
      });
    }

    postCalls++;
    if (postCalls === 1) {
      return createMockResponse({
        status: 403,
        data: { error: 'CSRF token mismatch' },
      });
    }

    capturedOptions = options;
    return createMockResponse({ status: 200, data: { ok: true } });
  };

  try {
    csrfManager.setToken('old-token');
    await apiClientRequest('/test/preserve-options', {
      method: 'POST',
      body: { test: 'payload' },
      credentials: 'include',
      headers: {
        'X-Trace-Id': 'trace-abc-123',
        'X-Client-Version': '1.0.0',
      },
    });

    assert.ok(capturedOptions, 'Retry options should be captured');
    const headers = new Headers(capturedOptions.headers);
    assert.strictEqual(headers.get('X-Trace-Id'), 'trace-abc-123', 'Custom header must be preserved');
    assert.strictEqual(headers.get('X-Client-Version'), '1.0.0', 'Custom header must be preserved');
    assert.strictEqual(headers.get('X-CSRF-Token'), 'preserved-token-456', 'CSRF token must be updated');
    assert.strictEqual(capturedOptions.credentials, 'include', 'Credentials mode must be preserved');
    assert.strictEqual(capturedOptions.body, JSON.stringify({ test: 'payload' }), 'Body must be preserved');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
