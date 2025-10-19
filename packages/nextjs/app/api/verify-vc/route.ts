import { NextRequest, NextResponse } from "next/server";
import { verifyCredential } from "did-jwt-vc";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import deployedContracts from "~~/contracts/deployedContracts";

const RPC_URL = process.env.POLYGON_AMOY_RPC_URL;

// Get contract info from deployed contracts for Polygon Amoy (chainId 80002)
const contractInfo = deployedContracts[80002]?.DocumentRegistry;
const REGISTRY_ADDRESS = contractInfo?.address as `0x${string}`;
const abi = contractInfo?.abi;


if (!REGISTRY_ADDRESS || !abi) {
  throw new Error("DocumentRegistry not found in deployed contracts for Polygon Amoy");
}

// Simple resolver approach - no complex DID resolution needed

// viem public client for Polygon Amoy
const client = createPublicClient({ 
  chain: {
    id: 80002,
    name: 'Polygon Amoy',
    network: 'polygon-amoy',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: {
      default: { http: [RPC_URL] },
      public: { http: [RPC_URL] }
    },
    blockExplorers: {
      default: { name: 'PolygonScan', url: 'https://amoy.polygonscan.com' }
    }
  }, 
  transport: http(RPC_URL) 
});

// ABI is now loaded from deployedContracts

export async function POST(req: NextRequest) {
  try {
    const { vcJwt } = await req.json();
    
    // Decode JWT to get issuer info and header
    const jwtParts = vcJwt.split('.');
    const header = JSON.parse(Buffer.from(jwtParts[0], 'base64url').toString());
    const payload = JSON.parse(Buffer.from(jwtParts[1], 'base64url').toString());
    const issuerDid = payload.iss;
    
    // Extract Ethereum address from DID
    const addressMatch = issuerDid.match(/did:ethr:[^:]+:(0x[a-fA-F0-9]{40})/);
    if (!addressMatch) {
      return NextResponse.json({ 
        validSignature: false, 
        error: "Invalid DID format - cannot extract Ethereum address",
        details: `Expected DID format: did:ethr:[chain]:0x[address] Got: ${issuerDid}`
      });
    }
    const issuerAddress = addressMatch[1];
    
    // Get the verification method ID from JWT header (kid field)
    const verificationMethodId = header.kid || `${issuerDid}#controller`;
    
    // Create a minimal resolver that constructs a proper DID document
    const minimalResolver = {
      resolve: async (did: string) => {
        return {
          didDocument: {
            '@context': [
              'https://www.w3.org/ns/did/v1',
              'https://w3id.org/security/suites/secp256k1recovery-2020/v2'
            ],
            id: did,
            verificationMethod: [{
              id: verificationMethodId,
              type: 'EcdsaSecp256k1RecoveryMethod2020',
              controller: did,
              blockchainAccountId: `${issuerAddress}@eip155:80002`
            }],
            assertionMethod: [verificationMethodId],
            authentication: [verificationMethodId],
            capabilityInvocation: [verificationMethodId]
          },
          didResolutionMetadata: {
            contentType: 'application/did+ld+json'
          },
          didDocumentMetadata: {}
        };
      }
    };
    
    try {
      // Use verifyCredential with the minimal resolver
      const verification = await verifyCredential(vcJwt, minimalResolver);
      
      if (!verification.verified) {
        return NextResponse.json({ 
          validSignature: false, 
          error: "VC signature verification failed",
          details: "The VC signature could not be verified"
        });
      }
      
      const payload2: any = verification.payload;
      const cs = payload2?.vc?.credentialSubject || {};
      
      // Get the document hash and registry address from VC
      const hashOrCommit = cs.docHash as `0x${string}`;
      const vcRegistryAddress = cs.registry as `0x${string}`;
      
      // Use registry address from VC, fallback to hardcoded if not present
      const registryAddress = vcRegistryAddress || REGISTRY_ADDRESS;
      
      // On-chain verification
      let anchored = false;
      let revoked = false;
      let onchainIssuer = "";
      let anchoredAt = 0;

      try {
        anchored = await client.readContract({ 
          address: registryAddress, 
          abi, 
          functionName: "isAnchored", 
          args: [hashOrCommit] 
        }) as boolean;
        
        if (anchored) {
          const record = await client.readContract({ 
            address: registryAddress, 
            abi, 
            functionName: "records", 
            args: [hashOrCommit] 
          }) as [string, bigint, boolean];
          
          onchainIssuer = record[0];
          anchoredAt = Number(record[1]);
          revoked = record[2];
        }
      } catch (e) {
        return NextResponse.json({ 
          validSignature: true, 
          anchored: false, 
          error: `On-chain verification failed: ${e instanceof Error ? e.message : 'Unknown error'}`,
          details: "VC signature is valid but could not verify on-chain status"
        });
      }

    return NextResponse.json({
      validSignature: verification.verified,
      hashOrCommit,
      issuerDid: payload2.iss,
      registryAddress,
      // Only return on-chain data if signature is valid
      ...(verification.verified ? {
        anchored,
        revoked,
        onchainIssuer: onchainIssuer || "unknown",
        anchoredAt
      } : {
        anchored: false,
        revoked: false,
        onchainIssuer: "unknown",
        anchoredAt: 0
      })
    });
    
    } catch (e: any) {
      console.error("Verify VC - JWT verification error:", e);
      return NextResponse.json({ validSignature: false, error: e.message });
    }
    
  } catch (e: any) {
    console.error("Verify VC - Error:", e);
    return NextResponse.json({ validSignature: false, error: e.message });
  }
}


