import React from 'react';

const WalletConnect = ({ isConnected, account, network, onConnect, onDisconnect }) => {
  const getNetworkName = (chainId) => {
    if (chainId === 11155111n) return 'Sepolia';
    if (chainId === 80001n) return 'Mumbai';
    return `Chain ${chainId}`;
  };

  const getNetworkColor = (chainId) => {
    if (chainId === 11155111n) return 'network-sepolia';
    if (chainId === 80001n) return 'network-mumbai';
    return 'bg-gray-100 text-gray-800';
  };

  if (!isConnected) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <h2 className="text-xl font-semibold mb-4">Connect Wallet</h2>
        <p className="text-gray-600 mb-4">
          Connect your MetaMask wallet to start bridging tokens
        </p>
        <button
          onClick={onConnect}
          className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Connect MetaMask
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">Wallet Connected</h2>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">Account</label>
          <p className="text-sm text-gray-900 font-mono">
            {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Network</label>
          <span className={`network-indicator ${getNetworkColor(network?.chainId)}`}>
            {network ? getNetworkName(network.chainId) : 'Unknown'}
          </span>
        </div>
        <button
          onClick={onDisconnect}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
};

export default WalletConnect;
