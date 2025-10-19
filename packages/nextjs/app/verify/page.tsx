"use client";

import { useState } from "react";

export default function VerifyPage() {
  const [vcJwt, setVcJwt] = useState("");
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const verify = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/verify-vc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vcJwt }),
      }).then(r => r.json());
      setResult(res);
    } catch (e) {
      setResult({ validSignature: false, error: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-6 space-y-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold">🎓 Verify University Diploma</h1>
      
      <div className="alert alert-info">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <span>Verify the authenticity of a university diploma credential. The system will check cryptographic signatures and blockchain anchoring.</span>
      </div>

      <label className="block">
        <span className="text-sm font-semibold">Diploma VC (JWT Token)</span>
        <textarea
          className="textarea textarea-bordered w-full h-32 resize-none mt-1"
          placeholder="Paste the diploma VC JWT token here..."
          value={vcJwt}
          onChange={e => setVcJwt(e.target.value)}
        />
        <div className="label">
          <span className="label-text-alt">Paste the complete JWT token received from the university</span>
        </div>
      </label>
      
      <button className="btn btn-primary w-full" onClick={verify} disabled={busy || vcJwt.length === 0}>
        {busy ? "Verifying..." : "🔍 Verify Diploma"}
      </button>

      {result && (
        <div className="mt-6 space-y-4">
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title">🎓 Diploma Verification Results</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="stat">
                  <div className="stat-title">Signature</div>
                  <div className="stat-value text-lg">
                    {result.validSignature ? "✅ Valid" : "❌ Invalid"}
                  </div>
                </div>
                
                <div className="stat">
                  <div className="stat-title">Blockchain Status</div>
                  <div className="stat-value text-lg">
                    {result.anchored ? "✅ Anchored" : "❌ Not Anchored"}
                  </div>
                </div>
                
                <div className="stat">
                  <div className="stat-title">Revocation Status</div>
                  <div className="stat-value text-lg">
                    {result.revoked ? "❌ Revoked" : "✅ Active"}
                  </div>
                </div>
                
                <div className="stat">
                  <div className="stat-title">Issuer</div>
                  <div className="stat-value text-sm">
                    <code className="text-xs">{result.onchainIssuer}</code>
                  </div>
                </div>
              </div>
              
              {result.anchoredAt && (
                <div className="mt-4">
                  <div className="text-sm text-gray-600">
                    Anchored on blockchain at: {new Date(result.anchoredAt * 1000).toLocaleString()}
                  </div>
                </div>
              )}
              
              <div className="card-actions justify-end">
                <div className="badge badge-outline">
                  {result.validSignature && result.anchored && !result.revoked ? "✅ Verified Diploma" : "❌ Invalid Diploma"}
                </div>
              </div>
            </div>
          </div>
          
          <details className="collapse collapse-arrow bg-base-200">
            <summary className="collapse-title text-sm font-medium">View Raw Verification Data</summary>
            <div className="collapse-content">
              <pre className="text-xs mt-2 whitespace-pre-wrap break-all bg-base-300 p-4 rounded">{JSON.stringify(result, null, 2)}</pre>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}


