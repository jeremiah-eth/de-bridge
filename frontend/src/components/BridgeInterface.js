import React, { useState } from 'react';
import { ethers } from 'ethers';

const BridgeInterface = ({ provider, signer, account, network, contracts, tokenAbi, bridgeAbi, onTransaction }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('input'); // 'input', 'approve', 'bridge'

  const isEthereum = network.chainId.toString() === '11155111';
  const isPolygon = network.chainId.toString() === '80001';

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setAmount(value);
    }
  };

  const handleApprove = async () => {
    if (!signer || !amount) return;

    try {
      setLoading(true);
      setStep('approve');

      const tokenAddress = contracts.sepolia.TestToken;
      const bridgeAddress = contracts.sepolia.BridgeEthereum;
      const tokenContract = new ethers.Contract(tokenAddress, tokenAbi, signer);

      const amountWei = ethers.parseEther(amount);
      const tx = await tokenContract.approve(bridgeAddress, amountWei);
      
      onTransaction({
        hash: tx.hash,
        type: 'approve',
        amount: amount,
        status: 'pending',
        timestamp: Date.now()
      });

      await tx.wait();
      setStep('bridge');
    } catch (error) {
      console.error('Error approving tokens:', error);
      alert('Error approving tokens. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLockTokens = async () => {
    if (!signer || !amount) return;

    try {
      setLoading(true);

      const tokenAddress = contracts.sepolia.TestToken;
      const bridgeAddress = contracts.sepolia.BridgeEthereum;
      const bridgeContract = new ethers.Contract(bridgeAddress, bridgeAbi, signer);

      const amountWei = ethers.parseEther(amount);
      const tx = await bridgeContract.lockTokens(tokenAddress, amountWei);
      
      onTransaction({
        hash: tx.hash,
        type: 'lock',
        amount: amount,
        status: 'pending',
        timestamp: Date.now()
      });

      await tx.wait();
      setAmount('');
      setStep('input');
      alert('Tokens locked successfully! Bridge admin will process the transfer.');
    } catch (error) {
      console.error('Error locking tokens:', error);
      alert('Error locking tokens. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBurnTokens = async () => {
    if (!signer || !amount) return;

    try {
      setLoading(true);

      const bridgeAddress = contracts.mumbai.BridgePolygon;
      const bridgeContract = new ethers.Contract(bridgeAddress, bridgeAbi, signer);

      const amountWei = ethers.parseEther(amount);
      const tx = await bridgeContract.burnTokens(amountWei);
      
      onTransaction({
        hash: tx.hash,
        type: 'burn',
        amount: amount,
        status: 'pending',
        timestamp: Date.now()
      });

      await tx.wait();
      setAmount('');
      alert('Tokens burned successfully! Bridge admin will process the transfer.');
    } catch (error) {
      console.error('Error burning tokens:', error);
      alert('Error burning tokens. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (isEthereum) {
      if (step === 'input') {
        await handleApprove();
      } else if (step === 'bridge') {
        await handleLockTokens();
      }
    } else if (isPolygon) {
      await handleBurnTokens();
    }
  };

  const getButtonText = () => {
    if (loading) return 'Processing...';
    
    if (isEthereum) {
      if (step === 'input') return 'Approve & Lock Tokens';
      if (step === 'bridge') return 'Lock Tokens';
    } else if (isPolygon) {
      return 'Burn Wrapped Tokens';
    }
    
    return 'Transfer';
  };

  const getDescription = () => {
    if (isEthereum) {
      return 'Lock your TEST tokens on Ethereum to mint wrapped tokens on Polygon';
    } else if (isPolygon) {
      return 'Burn your wrapped TEST tokens to unlock original tokens on Ethereum';
    }
    return 'Select a supported network to bridge tokens';
  };

  if (!isEthereum && !isPolygon) {
    return (
      <div className="text-center text-gray-500">
        <p>Please switch to Sepolia or Mumbai network to use the bridge</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-sm text-gray-600 mb-4">{getDescription()}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Amount to Transfer
        </label>
        <div className="relative">
          <input
            type="text"
            value={amount}
            onChange={handleAmountChange}
            placeholder="0.0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
          />
          <span className="absolute right-3 top-2 text-sm text-gray-500">
            {isEthereum ? 'TEST' : 'wTEST'}
          </span>
        </div>
      </div>

      {isEthereum && step === 'approve' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm text-yellow-800">
            Step 1: Tokens approved. Click "Lock Tokens" to complete the bridge transfer.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !amount || parseFloat(amount) <= 0}
        className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors"
      >
        {getButtonText()}
      </button>

      <div className="text-xs text-gray-500 space-y-1">
        <p>• Minimum amount: 0.001 tokens</p>
        <p>• Maximum amount: 10,000 tokens</p>
        <p>• Bridge processing time: Manual (admin controlled)</p>
      </div>
    </form>
  );
};

export default BridgeInterface;
