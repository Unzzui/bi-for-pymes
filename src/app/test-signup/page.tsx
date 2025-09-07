'use client';

import { useState } from 'react';

export default function TestSignupPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testSignup = async () => {
    setLoading(true);
    console.log('🧪 Iniciando test signup...');
    
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'User',
          email: `testuser${Date.now()}@test.com`,
          organizationName: 'Test Company',
          password: 'password123',
          confirmPassword: 'password123'
        }),
      });

      const data = await response.json();
      console.log('📨 API Response:', data);
      setResult(data);

      if (data.success && data.organization) {
        const setupUrl = `/org/${data.organization.slug}/setup`;
        console.log('🔄 Should redirect to:', setupUrl);
        
        // Test the redirect
        window.location.href = setupUrl;
      }

    } catch (error) {
      console.error('❌ Error:', error);
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Test Signup Page</h1>
      
      <button 
        onClick={testSignup}
        disabled={loading}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Signup API'}
      </button>

      {result && (
        <div className="mt-4 p-4 border rounded">
          <h2 className="font-bold">Result:</h2>
          <pre className="mt-2 text-sm bg-gray-100 p-2 rounded overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}