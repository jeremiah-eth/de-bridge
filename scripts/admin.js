const { ethers } = require("hardhat");

/**
 * Admin script for processing bridge transactions
 * This script helps bridge admins process lock/burn events manually
 */

// Contract addresses - Update these after deployment
const CONTRACTS = {
  sepolia: {
    BridgeEthereum: "0x...", // Update with your deployed address
  },
  mumbai: {
    BridgePolygon: "0x...", // Update with your deployed address
  }
};

async function main() {
  console.log("Bridge Admin Tool");
  console.log("================\n");

  const [admin] = await ethers.getSigners();
  console.log("Admin account:", admin.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(admin.address)), "ETH\n");

  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("Current network:", network.name, "Chain ID:", network.chainId.toString());

  if (network.chainId === 11155111n) {
    console.log("\n🔒 Processing Ethereum → Polygon transfers");
    await processEthereumToPolygon();
  } else if (network.chainId === 80001n) {
    console.log("\n🔥 Processing Polygon → Ethereum transfers");
    await processPolygonToEthereum();
  } else {
    console.log("\n❌ Please switch to Sepolia or Mumbai network");
    return;
  }
}

async function processEthereumToPolygon() {
  const bridgeAddress = CONTRACTS.sepolia.BridgeEthereum;
  if (bridgeAddress === "0x...") {
    console.log("❌ Please update BridgeEthereum address in the script");
    return;
  }

  const bridge = await ethers.getContractAt("BridgeEthereum", bridgeAddress);
  
  // Get the latest nonce
  const currentNonce = await bridge.nonce();
  console.log("Current nonce:", currentNonce.toString());

  // In a real implementation, you would:
  // 1. Listen for TokensLocked events
  // 2. Verify the transaction on Ethereum
  // 3. Call mintTokens on Polygon bridge
  
  console.log("\n📋 Manual processing steps:");
  console.log("1. Check TokensLocked events on Etherscan");
  console.log("2. Verify transaction details");
  console.log("3. Switch to Mumbai network");
  console.log("4. Call mintTokens on BridgePolygon contract");
  console.log("\nExample command:");
  console.log(`bridgePolygon.mintTokens(userAddress, amount, nonce)`);
}

async function processPolygonToEthereum() {
  const bridgeAddress = CONTRACTS.mumbai.BridgePolygon;
  if (bridgeAddress === "0x...") {
    console.log("❌ Please update BridgePolygon address in the script");
    return;
  }

  const bridge = await ethers.getContractAt("BridgePolygon", bridgeAddress);
  
  // Get the latest nonce
  const currentNonce = await bridge.nonce();
  console.log("Current nonce:", currentNonce.toString());

  // In a real implementation, you would:
  // 1. Listen for TokensBurned events
  // 2. Verify the transaction on Polygon
  // 3. Call unlockTokens on Ethereum bridge
  
  console.log("\n📋 Manual processing steps:");
  console.log("1. Check TokensBurned events on Polygonscan");
  console.log("2. Verify transaction details");
  console.log("3. Switch to Sepolia network");
  console.log("4. Call unlockTokens on BridgeEthereum contract");
  console.log("\nExample command:");
  console.log(`bridgeEthereum.unlockTokens(userAddress, tokenAddress, amount, nonce)`);
}

// Helper function to process a specific transaction
async function processTransaction(nonce, userAddress, amount, tokenAddress = null) {
  const network = await ethers.provider.getNetwork();
  
  if (network.chainId === 11155111n) {
    // Process Ethereum → Polygon
    const bridgeAddress = CONTRACTS.sepolia.BridgeEthereum;
    const bridge = await ethers.getContractAt("BridgeEthereum", bridgeAddress);
    
    console.log(`\n🔓 Unlocking tokens for nonce ${nonce}`);
    console.log(`User: ${userAddress}`);
    console.log(`Amount: ${ethers.formatEther(amount)} TEST`);
    
    const tx = await bridge.unlockTokens(userAddress, tokenAddress, amount, nonce);
    await tx.wait();
    
    console.log("✅ Tokens unlocked successfully!");
    console.log("Transaction hash:", tx.hash);
    
  } else if (network.chainId === 80001n) {
    // Process Polygon → Ethereum
    const bridgeAddress = CONTRACTS.mumbai.BridgePolygon;
    const bridge = await ethers.getContractAt("BridgePolygon", bridgeAddress);
    
    console.log(`\n✨ Minting tokens for nonce ${nonce}`);
    console.log(`User: ${userAddress}`);
    console.log(`Amount: ${ethers.formatEther(amount)} wTEST`);
    
    const tx = await bridge.mintTokens(userAddress, amount, nonce);
    await tx.wait();
    
    console.log("✅ Tokens minted successfully!");
    console.log("Transaction hash:", tx.hash);
  }
}

// Export functions for use in other scripts
module.exports = {
  processTransaction,
  processEthereumToPolygon,
  processPolygonToEthereum
};

// Run if called directly
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
