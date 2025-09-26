const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Multi-Chain Bridge", function () {
  let testToken;
  let bridgeEthereum;
  let bridgePolygon;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy TestToken
    const TestToken = await ethers.getContractFactory("TestToken");
    testToken = await TestToken.deploy();
    await testToken.waitForDeployment();

    // Deploy BridgeEthereum
    const BridgeEthereum = await ethers.getContractFactory("BridgeEthereum");
    bridgeEthereum = await BridgeEthereum.deploy();
    await bridgeEthereum.waitForDeployment();

    // Deploy BridgePolygon
    const BridgePolygon = await ethers.getContractFactory("BridgePolygon");
    bridgePolygon = await BridgePolygon.deploy();
    await bridgePolygon.waitForDeployment();

    // Add TestToken as supported token
    await bridgeEthereum.addSupportedToken(await testToken.getAddress());
  });

  describe("TestToken", function () {
    it("Should have correct name and symbol", async function () {
      expect(await testToken.name()).to.equal("TestToken");
      expect(await testToken.symbol()).to.equal("TEST");
    });

    it("Should have correct initial supply", async function () {
      const totalSupply = await testToken.totalSupply();
      expect(totalSupply).to.equal(ethers.parseEther("1000000"));
    });

    it("Should allow minting by owner", async function () {
      const mintAmount = ethers.parseEther("100");
      await testToken.mint(user1.address, mintAmount);
      expect(await testToken.balanceOf(user1.address)).to.equal(mintAmount);
    });
  });

  describe("BridgeEthereum", function () {
    it("Should add supported token", async function () {
      const tokenAddress = await testToken.getAddress();
      expect(await bridgeEthereum.supportedTokens(tokenAddress)).to.be.true;
    });

    it("Should lock tokens successfully", async function () {
      const lockAmount = ethers.parseEther("100");
      
      // Mint tokens to user1
      await testToken.mint(user1.address, lockAmount);
      
      // Approve bridge contract
      await testToken.connect(user1).approve(await bridgeEthereum.getAddress(), lockAmount);
      
      // Lock tokens
      await expect(bridgeEthereum.connect(user1).lockTokens(await testToken.getAddress(), lockAmount))
        .to.emit(bridgeEthereum, "TokensLocked")
        .withArgs(user1.address, await testToken.getAddress(), lockAmount, 1, await getBlockTimestamp());
    });

    it("Should reject unsupported token", async function () {
      const unsupportedToken = user2.address; // Using address as unsupported token
      const lockAmount = ethers.parseEther("100");
      
      await expect(
        bridgeEthereum.connect(user1).lockTokens(unsupportedToken, lockAmount)
      ).to.be.revertedWith("Token not supported");
    });
  });

  describe("BridgePolygon", function () {
    it("Should have correct name and symbol", async function () {
      expect(await bridgePolygon.name()).to.equal("WrappedTestToken");
      expect(await bridgePolygon.symbol()).to.equal("wTEST");
    });

    it("Should mint tokens successfully", async function () {
      const mintAmount = ethers.parseEther("100");
      const nonce = 1;
      
      await expect(bridgePolygon.mintTokens(user1.address, mintAmount, nonce))
        .to.emit(bridgePolygon, "TokensMinted")
        .withArgs(user1.address, mintAmount, nonce, await getBlockTimestamp());
      
      expect(await bridgePolygon.balanceOf(user1.address)).to.equal(mintAmount);
    });

    it("Should burn tokens successfully", async function () {
      const burnAmount = ethers.parseEther("100");
      
      // First mint some tokens
      await bridgePolygon.mintTokens(user1.address, burnAmount, 1);
      
      // Then burn them
      await expect(bridgePolygon.connect(user1).burnTokens(burnAmount))
        .to.emit(bridgePolygon, "TokensBurned")
        .withArgs(user1.address, burnAmount, 1, await getBlockTimestamp());
      
      expect(await bridgePolygon.balanceOf(user1.address)).to.equal(0);
    });
  });

  describe("Access Control", function () {
    it("Should only allow owner to add supported tokens", async function () {
      await expect(
        bridgeEthereum.connect(user1).addSupportedToken(user2.address)
      ).to.be.revertedWithCustomError(bridgeEthereum, "OwnableUnauthorizedAccount");
    });

    it("Should only allow bridge admin to mint tokens", async function () {
      await expect(
        bridgePolygon.connect(user1).mintTokens(user2.address, ethers.parseEther("100"), 1)
      ).to.be.revertedWith("Only bridge admin");
    });
  });

  // Helper function to get block timestamp
  async function getBlockTimestamp() {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
});
