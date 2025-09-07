'use client';

export default function ManualTestPage() {
  const testDirectRedirect = () => {
    // Test direct redirect
    const testUrl = '/org/test-company/setup';
    console.log('🔄 Testing direct redirect to:', testUrl);
    window.location.href = testUrl;
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Manual Redirect Test</h1>
      
      <div className="space-y-4">
        <div>
          <button 
            onClick={testDirectRedirect}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Test Direct Redirect to /org/test-company/setup
          </button>
        </div>

        <div className="border-t pt-4">
          <h2 className="font-bold mb-2">Manual Links:</h2>
          <div className="space-y-2">
            <div>
              <a 
                href="/org/test-company/setup"
                className="text-blue-500 hover:underline block"
              >
                Direct Link: /org/test-company/setup
              </a>
            </div>
            <div>
              <a 
                href="/org/diego-company/setup"
                className="text-blue-500 hover:underline block"
              >
                Direct Link: /org/diego-company/setup
              </a>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <h2 className="font-bold mb-2">Instructions:</h2>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Click the button above and see if it redirects correctly</li>
            <li>Try the direct links</li>
            <li>Check browser console for any errors</li>
            <li>Try in incognito/private mode</li>
            <li>Try clearing browser cache (Ctrl+Shift+R)</li>
          </ol>
        </div>
      </div>
    </div>
  );
}