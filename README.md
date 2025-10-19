# 🎓 University Diploma Verification System

Built on [Scaffold-ETH 2](https://github.com/scaffold-eth/scaffold-eth-2), a modern Ethereum dApp framework.

A blockchain-based university diploma verification system that issues and verifies Verifiable Credentials (VCs) for academic diplomas using Ethereum DIDs and smart contracts.

## 🎯 What This System Does

This system allows universities to:

1. **📤 Upload Diploma Documents** - Upload diploma PDFs, images, or any diploma file
2. **🔗 Anchor on Blockchain** - Store diploma hash immutably on Polygon Amoy testnet
3. **📜 Issue Diploma VCs** - Create cryptographically signed Verifiable Credentials
4. **✅ Verify Diploma Authenticity** - Verify diploma authenticity without contacting the university

## 🚀 Quick Start

### Prerequisites

- Node.js (>= v20.18.3)
- Yarn
- MetaMask wallet
- Polygon Amoy MATIC (get from [faucet](https://faucet.polygon.technology/))

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo>
   cd diploma-verifier
   yarn install
   ```

2. **Deploy smart contract:**
   ```bash
   yarn deploy --network polygonAmoy
   ```

3. **Start the application:**
   ```bash
   yarn start
   ```

4. **Visit**: `http://localhost:3000`

## 📋 Usage

### Issue a Diploma VC (University Side)

1. Go to `/issue` page
2. Fill in diploma details:
   - **Student DID**: Student's decentralized identifier
   - **Degree**: e.g., "Bachelor of Computer Science"
   - **Major/Field**: e.g., "Computer Science"
   - **Graduation Year**: e.g., "2024"
   - **GPA**: Optional grade point average
3. Upload the diploma document (PDF, image, etc.)
4. Click "Anchor Diploma On-Chain" to store hash on blockchain
5. Connect your MetaMask wallet (university wallet)
6. Click "Issue Diploma VC" to create the credential

### Verify a Diploma VC (Employer/Anyone)

1. Go to `/verify` page
2. Paste the diploma VC JWT from the university
3. Click "🔍 Verify Diploma" to check authenticity and blockchain status
4. View verification results:
   - ✅ **Signature Valid**: Cryptographically verified
   - ✅ **Anchored**: Hash stored on blockchain
   - ✅ **Active**: Not revoked
   - 🏛 **Issuer**: University that issued the diploma

## 🏗 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Blockchain**: Polygon Amoy Testnet, Hardhat
- **Smart Contracts**: Solidity (DocumentRegistry)
- **DIDs**: `did:ethr` format with Ethereum Identity Registry
- **VCs**: JWT-based Verifiable Credentials
- **Web3**: Wagmi, Viem, RainbowKit


## 🔧 Configuration

### Environment Variables

Create `packages/nextjs/.env.local`:

```bash
ISSUER_PRIVKEY=0x... # Your private key for signing VCs
POLYGON_AMOY_RPC_URL=https://polygon-amoy.infura.io/v3/YOUR_KEY
CHAIN_NAME=polygon-amoy
REGISTRY_ADDRESS=0x87Fa8fa41594c6C4d1bf060D313e2aa44f6E5c32
```

### Network Configuration

- **Chain ID**: 80002 (Polygon Amoy)
- **Currency**: MATIC
- **Block Explorer**: https://amoy.polygonscan.com/
- **Registry Contract**: `0x87Fa8fa41594c6C4d1bf060D313e2aa44f6E5c32`

## 📚 Documentation

- **[API Documentation](packages/nextjs/README.md)** - API endpoints and usage

## 🎓 Diploma Validation Process

### Issue Diploma Page

*University interface for issuing diploma Verifiable Credentials - step1*
**Fill all diploma data + upload the diploma**
![Issue Diploma Page](public/validation_process/issue_vc_step1.png)

*University interface for issuing diploma Verifiable Credentials - step2*
**Anchor diploma to the Polygon Amoy blockchain**
![Issue Diploma Page](public/validation_process/issue_vc_step2.png)

![Issue Diploma Page](public/validation_process/issue_vc_step3.png)

*University interface for issuing diploma Verifiable Credentials - result*
**Generate a Verifiable Credential (VC)**
![Issue Diploma Page](public/validation_process/issue_vc_result.png)


### Verify Diploma Page

*Employer/verifier interface for checking diploma authenticity - step1*
**Enter the generated Verifiable Credential (VC)**
![Verify Diploma Page](public/validation_process/verify_step1.png)

*Employer/verifier interface for checking diploma authenticity - result*
**The diploma is verified by the employer**
![Verify Diploma Page](public/validation_process/verify_result.png)

### Home Page
![Home Page](public/validation_process/home-page.png)
*Main dashboard showing system overview and navigation*

## 🏛 Architecture

![High-Level Architecture](public/architecture/high_level_archi.png)

![Smart Contract Architecture](public/architecture/smart_contract_archi.png)

## 🔐 Security Features

- **Cryptographic Signatures**: VCs signed with Ethereum private keys
- **Blockchain Verification**: Document hashes stored on immutable blockchain
- **DID Authentication**: Uses `did:ethr` for decentralized identity
- **Tamper Detection**: Any document modification invalidates the VC

## 🌐 Supported Networks

- **Polygon Amoy** (Primary) - Chain ID: 80002

---

Built with ❤️ using [Scaffold-ETH 2](https://github.com/scaffold-eth/scaffold-eth-2)