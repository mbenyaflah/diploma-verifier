"use client";

import { useState } from "react";
import { useAccount, useChainId } from "wagmi";
import { useScaffoldWriteContract, useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { keccak256 } from "viem";

async function hashFileKeccak(file: File): Promise<`0x${string}`> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  return keccak256(bytes) as `0x${string}`;
}

export default function IssuePage() {
  const { address: connectedAddress } = useAccount();
  const chainId = useChainId();
  const [studentDid, setStudentDid] = useState("");
  const [degree, setDegree] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [gpa, setGpa] = useState("");
  const [major, setMajor] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileHashPreview, setFileHashPreview] = useState<`0x${string}` | "">("");
  const [anchorTx, setAnchorTx] = useState<`0x${string}` | "">("");
  const [vcJwt, setVcJwt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { writeContractAsync: writeRegistry } = useScaffoldWriteContract({ contractName: "DocumentRegistry" });
  
  // Check if document is already anchored
  const anchorKey = file ? fileHashPreview : "";
  const { data: isAnchored } = useScaffoldReadContract({
    contractName: "DocumentRegistry",
    functionName: "isAnchored",
    args: anchorKey ? [anchorKey as `0x${string}`] : undefined,
  });

  const onAnchor = async () => {
    if (!file) {
      alert("Please upload a document first");
      return;
    }

    setBusy(true);
    try {
      const docHash = await hashFileKeccak(file);
      const anchorKey = docHash;

      // Check if already anchored
      if (isAnchored) {
        alert("This diploma document is already anchored! Please upload a different document or check if you've already processed this diploma.");
        return;
      }
      
      const txHash = await writeRegistry({
        functionName: "anchorDocument",
        args: [anchorKey],
      });

      setAnchorTx(txHash as `0x${string}`);
      setVcJwt(null);
    } catch (e) {
      alert(`Error anchoring diploma: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      setBusy(false);
    }
  };

  const onIssue = async () => {
    if (!connectedAddress) {
      alert("Please connect your wallet first");
      return;
    }

    if (!anchorTx) {
      alert("Please anchor the diploma first");
      return;
    }

    if (!studentDid || !degree || !graduationYear || !major) {
      alert("Please fill in all required diploma fields");
      return;
    }
    
    setBusy(true);
    try {
      const res = await fetch("/api/issue-vc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentDid,
          degree,
          graduationYear,
          gpa,
          major,
          docHash: file ? await hashFileKeccak(file) : undefined,
          anchorTx,
          issuerAddress: connectedAddress,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Issue failed");
      setVcJwt(json.vcJwt);
    } catch (e) {
      console.error(e);
      alert(`Error issuing diploma VC: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">🎓 Issue University Diploma VC</h1>
      
      <div className="alert alert-info">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <span>Issue a verifiable credential for a university diploma. The diploma will be anchored on the blockchain for tamper-proof verification.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm font-semibold">Student DID *</span>
          <input className="input input-bordered w-full" value={studentDid} onChange={e => setStudentDid(e.target.value)} placeholder="did:ethr:80002:0x..." />
          <div className="label">
            <span className="label-text-alt">Student's decentralized identifier</span>
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Degree *</span>
          <input className="input input-bordered w-full" value={degree} onChange={e => setDegree(e.target.value)} placeholder="Bachelor of Computer Science" />
          <div className="label">
            <span className="label-text-alt">e.g., Bachelor, Master, PhD</span>
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Major/Field *</span>
          <input className="input input-bordered w-full" value={major} onChange={e => setMajor(e.target.value)} placeholder="Computer Science" />
          <div className="label">
            <span className="label-text-alt">Field of study</span>
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Graduation Year *</span>
          <input className="input input-bordered w-full" value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder="2024" />
          <div className="label">
            <span className="label-text-alt">Year of graduation</span>
          </div>
        </label>

        <label className="block md:col-span-2">
          <span className="text-sm font-semibold">GPA (Optional)</span>
          <input className="input input-bordered w-full" value={gpa} onChange={e => setGpa(e.target.value)} placeholder="3.8" />
          <div className="label">
            <span className="label-text-alt">Grade Point Average (optional)</span>
          </div>
        </label>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <label className="block">
          <span className="text-sm font-semibold">Upload Diploma Document *</span>
          <span className="text-xs text-gray-500 block">PDF, image, or any diploma file (hashed client-side with keccak256)</span>
          <input
            className="file-input file-input-bordered w-full"
            type="file"
            onChange={async e => {
              const f = e.target.files?.[0] || null;
              setFile(f);
              if (f) {
                try {
                  const h = await hashFileKeccak(f);
                  setFileHashPreview(h);
                } catch (err) {
                  console.error(err);
                  setFileHashPreview("");
                }
              } else {
                setFileHashPreview("");
              }
            }}
          />
          {fileHashPreview && (
            <div className="mt-2 text-xs break-all">
              Computed hash: <code>{fileHashPreview}</code>
            </div>
          )}
        </label>
      </div>

      {/* Connected wallet info */}
      <div className="block">
        <span className="text-sm font-medium">Connected Wallet (Issuer)</span>
        {connectedAddress ? (
          <div className="mt-1 p-3 bg-base-200 rounded-lg">
            <code className="text-sm">{connectedAddress}</code>
          </div>
        ) : (
          <div className="mt-1 p-3 bg-warning/20 rounded-lg">
            <span className="text-warning text-sm">Please connect your wallet to issue VCs</span>
          </div>
        )}
      </div>

      {/* Network info */}
      <div className="block">
        <span className="text-sm font-medium">Network</span>
        <div className="mt-1 p-3 bg-base-200 rounded-lg">
          {chainId === 80002 ? (
            <span className="text-success text-sm">✅ Connected to Polygon Amoy (Chain ID: {chainId})</span>
          ) : (
            <span className="text-error text-sm">❌ Wrong network. Please switch to Polygon Amoy (Chain ID: 80002). Current: {chainId}</span>
          )}
        </div>
      </div>

      {/* Document status */}
      {anchorKey && (
        <div className="block">
          <span className="text-sm font-medium">Document Status</span>
          <div className="mt-1 p-3 bg-base-200 rounded-lg">
            {isAnchored ? (
              <span className="text-success text-sm">✅ Document is already anchored</span>
            ) : (
              <span className="text-warning text-sm">⚠️ Document not yet anchored</span>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button 
          className="btn btn-primary" 
          onClick={onAnchor} 
          disabled={busy || !connectedAddress || !file || isAnchored || chainId !== 80002}
        >
          {!file ? "Upload Diploma First" : isAnchored ? "Already Anchored" : chainId !== 80002 ? "Switch to Polygon Amoy" : "Anchor Diploma On-Chain"}
        </button>
        <button 
          className="btn" 
          onClick={onIssue} 
          disabled={busy || !anchorTx || !connectedAddress}
        >
          Issue Diploma VC
        </button>
      </div>

      {anchorTx && (
        <div className="text-sm">Anchored tx: <code>{anchorTx}</code></div>
      )}

      {vcJwt && (
        <div className="mt-4">
          <div className="text-sm font-medium">VC JWT</div>
          <textarea 
            className="textarea textarea-bordered w-full h-32 resize-none" 
            readOnly 
            value={vcJwt} 
          />
        </div>
      )}
    </div>
  );
}


