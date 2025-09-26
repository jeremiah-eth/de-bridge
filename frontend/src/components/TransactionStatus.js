import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const TransactionStatus = ({ transactions, onUpdateTransaction }) => {
  const [expandedTx, setExpandedTx] = useState(null);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'success':
        return 'status-success';
      case 'error':
        return 'status-error';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'approve':
        return '✓';
      case 'lock':
        return '🔒';
      case 'burn':
        return '🔥';
      case 'mint':
        return '✨';
      default:
        return '📄';
    }
  };

  const getTypeDescription = (type) => {
    switch (type) {
      case 'approve':
        return 'Token Approval';
      case 'lock':
        return 'Lock Tokens';
      case 'burn':
        return 'Burn Wrapped Tokens';
      case 'mint':
        return 'Mint Wrapped Tokens';
      default:
        return 'Transaction';
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getExplorerUrl = (hash, network) => {
    if (network === 'sepolia') {
      return `https://sepolia.etherscan.io/tx/${hash}`;
    } else if (network === 'mumbai') {
      return `https://mumbai.polygonscan.com/tx/${hash}`;
    }
    return '#';
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No transactions yet</p>
        <p className="text-sm">Your bridge transactions will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((tx) => (
        <div key={tx.id} className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-lg">{getTypeIcon(tx.type)}</span>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {getTypeDescription(tx.type)}
                </h3>
                <p className="text-sm text-gray-600">
                  Amount: {tx.amount} {tx.type === 'burn' ? 'wTEST' : 'TEST'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tx.status)}`}>
                {tx.status}
              </span>
              <button
                onClick={() => setExpandedTx(expandedTx === tx.id ? null : tx.id)}
                className="text-gray-400 hover:text-gray-600"
              >
                {expandedTx === tx.id ? '▼' : '▶'}
              </button>
            </div>
          </div>

          {expandedTx === tx.id && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block font-medium text-gray-700">Transaction Hash</label>
                  <p className="font-mono text-gray-900 break-all">
                    {tx.hash ? `${tx.hash.slice(0, 10)}...${tx.hash.slice(-8)}` : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="block font-medium text-gray-700">Timestamp</label>
                  <p className="text-gray-900">{formatTime(tx.timestamp)}</p>
                </div>
                <div>
                  <label className="block font-medium text-gray-700">Type</label>
                  <p className="text-gray-900">{getTypeDescription(tx.type)}</p>
                </div>
                <div>
                  <label className="block font-medium text-gray-700">Amount</label>
                  <p className="text-gray-900">
                    {tx.amount} {tx.type === 'burn' ? 'wTEST' : 'TEST'}
                  </p>
                </div>
              </div>

              {tx.hash && (
                <div className="mt-4 flex space-x-2">
                  <a
                    href={getExplorerUrl(tx.hash, tx.network || 'sepolia')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    View on Explorer →
                  </a>
                </div>
              )}

              {tx.error && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">
                    <strong>Error:</strong> {tx.error}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default TransactionStatus;
