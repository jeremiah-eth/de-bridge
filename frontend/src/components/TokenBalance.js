import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const TokenBalance = ({ provider, account, network, contracts, tokenAbi, bridgeAbi }) => {
  const [balances, setBalances] = useState({
    token: '0',
    wrapped: '0',
    loading: true
  });

  const [allowance, setAllowance] = useState('0');

  useEffect(() => {
    if (!provider || !account || !network) return;

    const fetchBalances = async () => {
      try {
        setBalances(prev => ({ ...prev, loading: true }));

        const chainId = network.chainId.toString();
        const isEthereum = chainId === '11155111';
        const isPolygon = chainId === '80001';

        if (!isEthereum && !isPolygon) {
          setBalances(prev => ({ ...prev, loading: false }));
          return;
        }

        // Get TestToken balance
        const tokenAddress = isEthereum ? contracts.sepolia.TestToken : contracts.mumbai.TestToken;
        const tokenContract = new ethers.Contract(tokenAddress, tokenAbi, provider);
        const tokenBalance = await tokenContract.balanceOf(account);
        setBalances(prev => ({ ...prev, token: ethers.formatEther(tokenBalance) }));

        // Get wrapped token balance (only on Polygon)
        if (isPolygon) {
          const bridgeAddress = contracts.mumbai.BridgePolygon;
          const bridgeContract = new ethers.Contract(bridgeAddress, bridgeAbi, provider);
          const wrappedBalance = await bridgeContract.balanceOf(account);
          setBalances(prev => ({ ...prev, wrapped: ethers.formatEther(wrappedBalance) }));
        }

        // Get allowance (only on Ethereum)
        if (isEthereum) {
          const bridgeAddress = contracts.sepolia.BridgeEthereum;
          const allowanceAmount = await tokenContract.allowance(account, bridgeAddress);
          setAllowance(ethers.formatEther(allowanceAmount));
        }

        setBalances(prev => ({ ...prev, loading: false }));
      } catch (error) {
        console.error('Error fetching balances:', error);
        setBalances(prev => ({ ...prev, loading: false }));
      }
    };

    fetchBalances();

    // Refresh balances every 10 seconds
    const interval = setInterval(fetchBalances, 10000);
    return () => clearInterval(interval);
  }, [provider, account, network, contracts, tokenAbi, bridgeAbi]);

  const formatBalance = (balance) => {
    return parseFloat(balance).toFixed(4);
  };

  if (balances.loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const isEthereum = network.chainId.toString() === '11155111';
  const isPolygon = network.chainId.toString() === '80001';

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">TestToken Balance</h3>
        <p className="text-2xl font-bold text-primary-600">
          {formatBalance(balances.token)} TEST
        </p>
      </div>

      {isPolygon && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Wrapped Token Balance</h3>
          <p className="text-2xl font-bold text-secondary-600">
            {formatBalance(balances.wrapped)} wTEST
          </p>
        </div>
      )}

      {isEthereum && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Bridge Allowance</h3>
          <p className="text-lg text-gray-600">
            {formatBalance(allowance)} TEST
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Amount approved for bridge contract
          </p>
        </div>
      )}

      <div className="text-sm text-gray-500">
        <p>Network: {isEthereum ? 'Ethereum Sepolia' : isPolygon ? 'Polygon Mumbai' : 'Unknown'}</p>
        <p>Account: {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}</p>
      </div>
    </div>
  );
};

export default TokenBalance;
