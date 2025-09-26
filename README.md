# Multi-Chain Bridge

A complete full-stack multi-chain bridge for ERC-20 token transfers between Ethereum and Polygon networks.

## Features

- **Lock & Mint Mechanism**: Lock tokens on source chain, mint wrapped tokens on destination
- **Dual Network Support**: Ethereum Sepolia and Polygon Mumbai testnets
- **Modern Web Interface**: React frontend with MetaMask integration
- **Security Features**: Admin controls, minimum delays, maximum amounts
- **Transaction Tracking**: Real-time transaction status monitoring

## Project Structure

```
multi-chain-bridge/
├── contracts/
│   ├── BridgeEthereum.sol    # Ethereum side bridge (lock tokens)
│   ├── BridgePolygon.sol      # Polygon side bridge (mint wrapped tokens)
│   └── TestToken.sol          # ERC-20 test token
├── scripts/
│   └── deploy.js             # Deployment script for both networks
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   └── App.js           # Main application
│   └── package.json
├── hardhat.config.js
└── package.json
```

## Quick Start

### 1. Install Dependencies

```bash
# Install Hardhat dependencies
npm install

# Install frontend dependencies
npm run frontend:install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Network URLs (use Infura, Alchemy, or other providers)
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
MUMBAI_URL=https://polygon-mumbai.infura.io/v3/YOUR_INFURA_KEY

# Private key for deployment (keep secure!)
PRIVATE_KEY=your_private_key_here

# API keys for contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

### 3. Compile Contracts

```bash
npm run compile
```

### 4. Deploy Contracts

```bash
# Deploy to Sepolia (Ethereum testnet)
npm run deploy:sepolia

# Deploy to Mumbai (Polygon testnet)
npm run deploy:mumbai
```

### 5. Update Contract Addresses

After deployment, update the contract addresses in `frontend/src/App.js`:

```javascript
const CONTRACTS = {
  sepolia: {
    TestToken: "0x...", // Your deployed TestToken address
    BridgeEthereum: "0x...", // Your deployed BridgeEthereum address
  },
  mumbai: {
    TestToken: "0x...", // Your deployed TestToken address
    BridgePolygon: "0x...", // Your deployed BridgePolygon address
  }
};
```

### 6. Start Frontend

```bash
npm run frontend:start
```

## How It Works

### Bridge Mechanism

1. **Ethereum → Polygon**:
   - User locks TEST tokens in BridgeEthereum contract
   - Contract emits `TokensLocked` event
   - Bridge admin processes the event
   - BridgePolygon contract mints wrapped TEST tokens

2. **Polygon → Ethereum**:
   - User burns wrapped TEST tokens in BridgePolygon contract
   - Contract emits `TokensBurned` event
   - Bridge admin processes the event
   - BridgeEthereum contract unlocks original TEST tokens

### Security Features

- **Admin Controls**: Only bridge admin can process transfers
- **Nonce System**: Prevents duplicate processing
- **Amount Limits**: Maximum transfer amounts
- **Minimum Delays**: Security delays between operations
- **Reentrancy Protection**: Prevents reentrancy attacks

## Usage

### For Users

1. **Connect Wallet**: Connect MetaMask to the application
2. **Switch Networks**: Switch between Sepolia and Mumbai testnets
3. **Bridge Tokens**: 
   - On Ethereum: Lock TEST tokens to mint wrapped tokens on Polygon
   - On Polygon: Burn wrapped tokens to unlock TEST tokens on Ethereum
4. **Track Transactions**: Monitor transaction status in real-time

### For Bridge Admin

The bridge admin needs to manually process transfers by calling:

```solidity
// On Polygon (after Ethereum lock)
bridgePolygon.mintTokens(user, amount, nonce);

// On Ethereum (after Polygon burn)
bridgeEthereum.unlockTokens(user, token, amount, nonce);
```

## Contract Addresses

After deployment, you'll get contract addresses like:

```
Sepolia Deployment:
TestToken: 0x1234...
BridgeEthereum: 0x5678...

Mumbai Deployment:
TestToken: 0x9abc...
BridgePolygon: 0xdef0...
```

## Testing

```bash
# Run tests
npm test

# Run tests with gas reporting
REPORT_GAS=true npm test
```

## Troubleshooting

### Common Issues

1. **"Token not supported"**: Make sure TestToken is added as supported token
2. **"Insufficient allowance"**: Approve tokens before locking
3. **"Amount exceeds maximum"**: Check maximum transfer limits
4. **Network errors**: Ensure you're on the correct testnet

### Getting Test Tokens

- **Sepolia**: Use faucets like [Sepolia Faucet](https://sepoliafaucet.com/)
- **Mumbai**: Use faucets like [Polygon Faucet](https://faucet.polygon.technology/)

## Development

### Adding New Features

1. **New Token Support**: Add token to supported tokens list
2. **Automated Processing**: Implement off-chain event monitoring
3. **Additional Networks**: Extend bridge to other chains
4. **UI Improvements**: Enhance frontend with more features

### Security Considerations

- Always test on testnets first
- Implement proper access controls
- Add comprehensive event monitoring
- Consider implementing automated processing with proper security measures

## License

MIT License - see LICENSE file for details.
