const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("Deploying to network:", network.name, "Chain ID:", network.chainId.toString());

  // Deploy TestToken
  console.log("\nDeploying TestToken...");
  const TestToken = await ethers.getContractFactory("TestToken");
  const testToken = await TestToken.deploy();
  await testToken.waitForDeployment();
  const testTokenAddress = await testToken.getAddress();
  console.log("TestToken deployed to:", testTokenAddress);

  // Deploy appropriate bridge contract based on network
  if (network.chainId === 11155111n) { // Sepolia (Ethereum testnet)
    console.log("\nDeploying BridgeEthereum...");
    const BridgeEthereum = await ethers.getContractFactory("BridgeEthereum");
    const bridgeEthereum = await BridgeEthereum.deploy();
    await bridgeEthereum.waitForDeployment();
    const bridgeEthereumAddress = await bridgeEthereum.getAddress();
    console.log("BridgeEthereum deployed to:", bridgeEthereumAddress);

    // Add TestToken as supported token
    console.log("\nAdding TestToken as supported token...");
    await bridgeEthereum.addSupportedToken(testTokenAddress);
    console.log("TestToken added as supported token");

    // Save deployment info
    const deploymentInfo = {
      network: "sepolia",
      chainId: network.chainId.toString(),
      contracts: {
        TestToken: testTokenAddress,
        BridgeEthereum: bridgeEthereumAddress
      },
      deployer: deployer.address
    };
    
    console.log("\nDeployment Summary:");
    console.log(JSON.stringify(deploymentInfo, null, 2));

  } else if (network.chainId === 80001n) { // Mumbai (Polygon testnet)
    console.log("\nDeploying BridgePolygon...");
    const BridgePolygon = await ethers.getContractFactory("BridgePolygon");
    const bridgePolygon = await BridgePolygon.deploy();
    await bridgePolygon.waitForDeployment();
    const bridgePolygonAddress = await bridgePolygon.getAddress();
    console.log("BridgePolygon deployed to:", bridgePolygonAddress);

    // Save deployment info
    const deploymentInfo = {
      network: "mumbai",
      chainId: network.chainId.toString(),
      contracts: {
        TestToken: testTokenAddress,
        BridgePolygon: bridgePolygonAddress
      },
      deployer: deployer.address
    };
    
    console.log("\nDeployment Summary:");
    console.log(JSON.stringify(deploymentInfo, null, 2));

  } else {
    console.log("\nDeploying both bridge contracts for local testing...");
    
    // Deploy BridgeEthereum
    const BridgeEthereum = await ethers.getContractFactory("BridgeEthereum");
    const bridgeEthereum = await BridgeEthereum.deploy();
    await bridgeEthereum.waitForDeployment();
    const bridgeEthereumAddress = await bridgeEthereum.getAddress();
    console.log("BridgeEthereum deployed to:", bridgeEthereumAddress);

    // Deploy BridgePolygon
    const BridgePolygon = await ethers.getContractFactory("BridgePolygon");
    const bridgePolygon = await BridgePolygon.deploy();
    await bridgePolygon.waitForDeployment();
    const bridgePolygonAddress = await bridgePolygon.getAddress();
    console.log("BridgePolygon deployed to:", bridgePolygonAddress);

    // Add TestToken as supported token
    console.log("\nAdding TestToken as supported token...");
    await bridgeEthereum.addSupportedToken(testTokenAddress);
    console.log("TestToken added as supported token");

    // Save deployment info
    const deploymentInfo = {
      network: "local",
      chainId: network.chainId.toString(),
      contracts: {
        TestToken: testTokenAddress,
        BridgeEthereum: bridgeEthereumAddress,
        BridgePolygon: bridgePolygonAddress
      },
      deployer: deployer.address
    };
    
    console.log("\nDeployment Summary:");
    console.log(JSON.stringify(deploymentInfo, null, 2));
  }

  console.log("\nDeployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
