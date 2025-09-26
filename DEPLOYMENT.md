# Deployment Guide

## Prerequisites

1. **Node.js** (v16 or higher)
2. **MetaMask** browser extension
3. **Testnet ETH** for Sepolia
4. **Testnet MATIC** for Mumbai
5. **Infura/Alchemy account** for RPC endpoints

## Step-by-Step Deployment

### 1. Environment Setup

Create a `.env` file in the root directory:

```env
# Network URLs
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
MUMBAI_URL=https://polygon-mumbai.infura.io/v3/YOUR_INFURA_KEY

# Private key (keep secure!)
PRIVATE_KEY=your_private_key_here

# API keys for verification
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

### 2. Install Dependencies

```bash
npm install
cd frontend && npm install && cd ..
```

### 3. Compile Contracts

```bash
npm run compile
```

### 4. Deploy to Sepolia

```bash
npm run deploy:sepolia
```

Expected output:
```
Deploying contracts with the account: 0x...
Account balance: 1000000000000000000
Deploying to network: sepolia Chain ID: 11155111

Deploying TestToken...
TestToken deployed to: 0x1234...

Deploying BridgeEthereum...
BridgeEthereum deployed to: 0x5678...

Adding TestToken as supported token...
TestToken added as supported token

Deployment Summary:
{
  "network": "sepolia",
  "chainId": "11155111",
  "contracts": {
    "TestToken": "0x1234...",
    "BridgeEthereum": "0x5678..."
  },
  "deployer": "0x..."
}
```

### 5. Deploy to Mumbai

```bash
npm run deploy:mumbai
```

Expected output:
```
Deploying contracts with the account: 0x...
Account balance: 1000000000000000000
Deploying to network: mumbai Chain ID: 80001

Deploying TestToken...
TestToken deployed to: 0x9abc...

Deploying BridgePolygon...
BridgePolygon deployed to: 0xdef0...

Deployment Summary:
{
  "network": "mumbai",
  "chainId": "80001",
  "contracts": {
    "TestToken": "0x9abc...",
    "BridgePolygon": "0xdef0..."
  },
  "deployer": "0x..."
}
```

### 6. Update Frontend Configuration

Update `frontend/src/App.js` with your deployed contract addresses:

```javascript
const CONTRACTS = {
  sepolia: {
    TestToken: "0x1234...", // Your Sepolia TestToken address
    BridgeEthereum: "0x5678...", // Your Sepolia BridgeEthereum address
  },
  mumbai: {
    TestToken: "0x9abc...", // Your Mumbai TestToken address
    BridgePolygon: "0xdef0...", // Your Mumbai BridgePolygon address
  }
};
```

### 7. Start Frontend

```bash
npm run frontend:start
```

The application will be available at `http://localhost:3000`

## Testing the Bridge

### 1. Get Test Tokens

- **Sepolia ETH**: Use [Sepolia Faucet](https://sepoliafaucet.com/)
- **Mumbai MATIC**: Use [Polygon Faucet](https://faucet.polygon.technology/)

### 2. Mint Test Tokens

On both networks, mint some TEST tokens:

```javascript
// In browser console or via contract interaction
const testToken = new ethers.Contract(TEST_TOKEN_ADDRESS, TEST_TOKEN_ABI, signer);
await testToken.mint(userAddress, ethers.parseEther("100"));
```

### 3. Test Bridge Flow

1. **Connect MetaMask** to the frontend
2. **Switch to Sepolia** network
3. **Approve tokens** for bridge contract
4. **Lock tokens** to initiate transfer
5. **Switch to Mumbai** network
6. **Check wrapped token balance**

### 4. Manual Processing (Admin)

As the bridge admin, you need to manually process transfers:

```javascript
// After locking on Ethereum, mint on Polygon
const bridgePolygon = new ethers.Contract(BRIDGE_POLYGON_ADDRESS, BRIDGE_POLYGON_ABI, adminSigner);
await bridgePolygon.mintTokens(userAddress, amount, nonce);

// After burning on Polygon, unlock on Ethereum
const bridgeEthereum = new ethers.Contract(BRIDGE_ETHEREUM_ADDRESS, BRIDGE_ETHEREUM_ABI, adminSigner);
await bridgeEthereum.unlockTokens(userAddress, tokenAddress, amount, nonce);
```

## Verification

### Verify Contracts on Etherscan

```bash
# Verify Sepolia contracts
npx hardhat verify --network sepolia 0x1234... # TestToken
npx hardhat verify --network sepolia 0x5678... # BridgeEthereum
```

### Verify Contracts on Polygonscan

```bash
# Verify Mumbai contracts
npx hardhat verify --network mumbai 0x9abc... # TestToken
npx hardhat verify --network mumbai 0xdef0... # BridgePolygon
```

## Troubleshooting

### Common Issues

1. **"Insufficient funds"**: Ensure you have enough testnet ETH/MATIC
2. **"Contract not deployed"**: Check contract addresses in frontend
3. **"Token not supported"**: Verify TestToken is added to supported tokens
4. **"Network mismatch"**: Ensure MetaMask is on correct network

### Getting Help

- Check contract events on block explorers
- Verify contract states using `hardhat console`
- Test with small amounts first
- Monitor gas usage and adjust limits if needed

## Next Steps

1. **Implement automated processing** with off-chain monitoring
2. **Add more tokens** to the bridge
3. **Enhance security** with additional checks
4. **Improve UI/UX** with better error handling
5. **Add support for more networks**
