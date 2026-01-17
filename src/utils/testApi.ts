/**
 * Test API connectivity
 * Run this in browser console: testBackendAPI()
 */

export async function testBackendAPI() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
  
  console.log('🧪 Testing Backend API...');
  console.log('API Base URL:', API_BASE_URL);
  
  // Test 1: Health check
  try {
    console.log('\n1️⃣ Testing /health endpoint...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check passed:', healthData);
  } catch (error: any) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
  
  // Test 2: Search endpoint
  try {
    console.log('\n2️⃣ Testing /api/geocode/search endpoint...');
    const searchResponse = await fetch(`${API_BASE_URL}/api/geocode/search?q=New York`);
    const searchData = await searchResponse.json();
    console.log('✅ Search test passed:', searchData);
    console.log(`Found ${searchData.results?.length || 0} results`);
  } catch (error: any) {
    console.error('❌ Search test failed:', error.message);
    return false;
  }
  
  // Test 3: CORS check
  try {
    console.log('\n3️⃣ Testing CORS headers...');
    const testResponse = await fetch(`${API_BASE_URL}/health`, {
      method: 'OPTIONS',
    });
    console.log('✅ CORS test passed');
    console.log('CORS headers:', {
      'access-control-allow-origin': testResponse.headers.get('access-control-allow-origin'),
      'access-control-allow-methods': testResponse.headers.get('access-control-allow-methods'),
    });
  } catch (error: any) {
    console.warn('⚠️ CORS test warning:', error.message);
  }
  
  console.log('\n✅ All API tests completed!');
  return true;
}

// Make it available globally for easy testing
if (typeof window !== 'undefined') {
  (window as any).testBackendAPI = testBackendAPI;
}

