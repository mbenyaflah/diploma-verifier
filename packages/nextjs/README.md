## API: Issue University Diploma VC (JWT)

POST `/api/issue-vc`

Body JSON:

```json
{
  "studentDid": "did:ethr:80002:0xabc...",
  "degree": "Bachelor of Computer Science",
  "major": "Computer Science",
  "graduationYear": "2024",
  "gpa": "3.8",
  "docHash": "0x...", // Diploma document hash (required)
  "anchorTx": "0x...", // Transaction hash from anchoring
  "issuerAddress": "0x..." // University wallet address
}
```

Response:

```json
{
  "vcJwt": "eyJhbGciOiJFUzI1Nks..."
}
```

## API: Verify University Diploma VC

POST `/api/verify-vc`

Body JSON:

```json
{
  "vcJwt": "eyJhbGciOiJFUzI1Nks..."
}
```

Response:

```json
{
  "validSignature": true,
  "anchored": true,
  "revoked": false,
  "onchainIssuer": "0x...",
  "anchoredAt": 1234567890,
  "hashOrCommit": "0x...",
  "issuerDid": "did:ethr:80002:0x...",
  "registryAddress": "0x87Fa8fa41594c6C4d1bf060D313e2aa44f6E5c32"
}
```

Environment variables (set in `packages/nextjs/.env.local`):

```
ISSUER_PRIVKEY=0x<hex_private_key> # For signing VCs
POLYGON_AMOY_RPC_URL=https://polygon-amoy.infura.io/v3/YOUR_KEY
CHAIN_NAME=polygon-amoy
REGISTRY_ADDRESS=0x87Fa8fa41594c6C4d1bf060D313e2aa44f6E5c32 # DocumentRegistry contract address
```


