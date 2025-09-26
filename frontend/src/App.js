import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import WalletConnect from './components/WalletConnect';
import TokenBalance from './components/TokenBalance';
import BridgeInterface from './components/BridgeInterface';
import TransactionStatus from './components/TransactionStatus';
import './App.css';

// Contract addresses - Update these after deployment
const CONTRACTS = {
  sepolia: {
    TestToken: "0x...", // Update after deployment
    BridgeEthereum: "0x...", // Update after deployment
  },
  mumbai: {
    TestToken: "0x...", // Update after deployment
    BridgePolygon: "0x...", // Update after deployment
  }
};

// Contract ABIs (simplified for demo)
const TEST_TOKEN_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 amount)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

const BRIDGE_ETHEREUM_ABI = [
  "function lockTokens(address token, uint256 amount)",
  "function unlockTokens(address user, address token, uint256 amount, uint256 nonce)",
  "function addSupportedToken(address token)",
  "function supportedTokens(address token) view returns (bool)",
  "function nonce() view returns (uint256)",
  "event TokensLocked(address indexed user, address indexed token, uint256 amount, uint256 indexed nonce, uint256 timestamp)"
];

const BRIDGE_POLYGON_ABI = [
  "function mintTokens(address user, uint256 amount, uint256 nonce)",
  "function burnTokens(uint256 amount)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function nonce() view returns (uint256)",
  "event TokensMinted(address indexed user, uint256 amount, uint256 indexed nonce, uint256 timestamp)",
  "event TokensBurned(address indexed user, uint256 amount, uint256 indexed nonce, uint256 timestamp)"
];

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [network, setNetwork] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [transactions, setTransactions] = useState([]);

  // Connect wallet
  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        const signer = await provider.getSigner();
        const network = await provider.getNetwork();
        
        setProvider(provider);
        setSigner(signer);
        setAccount(accounts[0]);
        setNetwork(network);
        setIsConnected(true);
        
        console.log("Connected to:", accounts[0]);
        console.log("Network:", network.name, "Chain ID:", network.chainId.toString());
      } else {
        alert("Please install MetaMask!");
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
      alert("Error connecting wallet. Please try again.");
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setNetwork(null);
    setIsConnected(false);
    setTransactions([]);
  };

  // Add transaction to tracking
  const addTransaction = (tx) => {
    setTransactions(prev => [...prev, { ...tx, id: Date.now() }]);
  };

  // Update transaction status
  const updateTransaction = (id, updates) => {
    setTransactions(prev => 
      prev.map(tx => 
        tx.id === id ? { ...tx, ...updates } : tx
      )
    );
  };

  // Listen for network changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
      
      window.ethereum.on('accountsChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Multi-Chain Bridge
          </h1>
          <p className="text-lg text-gray-600">
            Transfer ERC-20 tokens between Ethereum and Polygon networks
          </p>
        </div>

        {/* Wallet Connection */}
        <div className="max-w-md mx-auto mb-8">
          <WalletConnect
            isConnected={isConnected}
            account={account}
            network={network}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
          />
        </div>

        {/* Main Interface */}
        {isConnected && (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Token Balance */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Token Balance</h2>
                <TokenBalance
                  provider={provider}
                  account={account}
                  network={network}
                  contracts={CONTRACTS}
                  tokenAbi={TEST_TOKEN_ABI}
                  bridgeAbi={network.chainId === 11155111n ? BRIDGE_ETHEREUM_ABI : BRIDGE_POLYGON_ABI}
                />
              </div>

              {/* Bridge Interface */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Bridge Transfer</h2>
                <BridgeInterface
                  provider={provider}
                  signer={signer}
                  account={account}
                  network={network}
                  contracts={CONTRACTS}
                  tokenAbi={TEST_TOKEN_ABI}
                  bridgeAbi={network.chainId === 11155111n ? BRIDGE_ETHEREUM_ABI : BRIDGE_POLYGON_ABI}
                  onTransaction={addTransaction}
                />
              </div>
            </div>

            {/* Transaction Status */}
            {transactions.length > 0 && (
              <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Transaction Status</h2>
                <TransactionStatus
                  transactions={transactions}
                  onUpdateTransaction={updateTransaction}
                />
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        {!isConnected && (
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">How to Use</h2>
            <div className="space-y-4 text-gray-600">
              <div>
                <h3 className="font-semibold text-gray-900">1. Connect Wallet</h3>
                <p>Connect your MetaMask wallet to get started.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">2. Switch Networks</h3>
                <p>Switch between Sepolia (Ethereum) and Mumbai (Polygon) testnets.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">3. Bridge Tokens</h3>
                <p>Lock tokens on Ethereum to mint wrapped tokens on Polygon, or burn wrapped tokens to unlock on Ethereum.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">4. Track Transactions</h3>
                <p>Monitor your bridge transactions and their status.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
