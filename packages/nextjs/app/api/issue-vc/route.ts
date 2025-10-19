import { NextRequest, NextResponse } from "next/server";
import { createVerifiableCredentialJwt } from "did-jwt-vc";
import { EthrDID } from "ethr-did";
import type { Issuer } from "did-jwt-vc";

const ISSUER_PRIVKEY = process.env.ISSUER_PRIVKEY!;
const CHAIN_NAME = process.env.CHAIN_NAME || "polygon-amoy";
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS!;

export async function POST(req: NextRequest) {
  try {
    const { studentDid, degree, graduationYear, gpa, major, docHash, anchorTx, issuerAddress } = await req.json();
    
    // Validate required fields
    if (!issuerAddress) {
      return NextResponse.json({ error: "issuerAddress is required" }, { status: 400 });
    }
    
    if (!studentDid) {
      return NextResponse.json({ error: "studentDid is required" }, { status: 400 });
    }
    
    if (!degree || !graduationYear || !major) {
      return NextResponse.json({ error: "degree, graduationYear, and major are required" }, { status: 400 });
    }
    
    // VC issuer DID based on issuerAddress from connected wallet
    const issuerDid = new EthrDID({
      identifier: issuerAddress,
      privateKey: ISSUER_PRIVKEY,
      chainNameOrId: 80002, // Polygon Amoy chain ID
    });

    const typedIssuer: Issuer = {
      did: issuerDid.did,
      signer: issuerDid.signer!,
      alg: "ES256K-R",
    };

    const issuanceDate = new Date().toISOString();
    const vcPayload: any = {
      sub: studentDid,
      nbf: Math.floor(Date.now()/1000),
      vc: {
        "@context": ["https://www.w3.org/2018/credentials/v1"],
        type: ["VerifiableCredential", "UniversityDiplomaCredential"],
        issuer: issuerDid.did,
        issuanceDate,
        credentialSubject: {
          id: studentDid,
          type: "UniversityDiploma",
          degree,
          major,
          graduationYear,
          gpa: gpa || undefined,
          registry: REGISTRY_ADDRESS,
          anchorTx,
          issuerAddress,
          docHash,
        }
      }
    };

    const vcJwt = await createVerifiableCredentialJwt(vcPayload, typedIssuer);
    return NextResponse.json({ vcJwt });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}


