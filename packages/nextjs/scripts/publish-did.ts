#!/usr/bin/env tsx

import * as dotenv from "dotenv";
import { EthrDID } from "ethr-did";
import { Wallet, ethers } from "ethers";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

// Configuration for Polygon Amoy testnet
const PRIVATE_KEY = process.env.ISSUER_PRIVKEY;
const RPC_URL = process.env.POLYGON_AMOY_RPC_URL;

if (!PRIVATE_KEY) {
  console.error("ISSUER_PRIVKEY is not set in .env.local");
  process.exit(1);
}

if (!RPC_URL) {
  console.error("POLYGON_AMOY_RPC_URL is not set in .env.local");
  process.exit(1);
}

async function publishDID() {
  try {
    const wallet = new Wallet(PRIVATE_KEY);
    const provider = new ethers.JsonRpcProvider(RPC_URL);

    // Minimal balance check (don't print balances or RPC URL)
    const balance = await provider.getBalance(wallet.address);
    if (balance === 0n) {
      console.error("Insufficient MATIC balance for the issuer wallet on Polygon Amoy");
      process.exit(1);
    }

    // Create DID for Polygon Amoy testnet
    const did = new EthrDID({
      identifier: wallet.address,
      privateKey: PRIVATE_KEY,
      chainNameOrId: 80002,
      rpcUrl: RPC_URL,
    });

    // Output only essential info
    console.log("Issuer DID:", did.did);
    console.log("Issuer address:", wallet.address);
  } catch (error: any) {
    console.error("Failed to create issuer DID:", error?.message || error);
    process.exit(1);
  }
}

publishDID();
