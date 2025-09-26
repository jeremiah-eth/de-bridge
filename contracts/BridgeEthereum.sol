// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title BridgeEthereum
 * @dev Bridge contract for Ethereum side - locks tokens and emits events
 * This contract handles the "lock" side of the bridge mechanism
 */
contract BridgeEthereum is Ownable, ReentrancyGuard {
    // Events for tracking bridge operations
    event TokensLocked(
        address indexed user,
        address indexed token,
        uint256 amount,
        uint256 indexed nonce,
        uint256 timestamp
    );
    
    event TokensUnlocked(
        address indexed user,
        address indexed token,
        uint256 amount,
        uint256 indexed nonce,
        uint256 timestamp
    );
    
    // State variables
    mapping(address => bool) public supportedTokens;
    mapping(uint256 => bool) public processedNonces;
    uint256 public nonce;
    uint256 public minDelay = 1 hours; // Minimum delay for security
    uint256 public maxAmount = 10000 * 10**18; // Maximum amount per transaction
    
    // Bridge admin address (for manual processing in MVP)
    address public bridgeAdmin;
    
    constructor() Ownable(msg.sender) {
        bridgeAdmin = msg.sender;
    }
    
    /**
     * @dev Add a supported token for bridging
     * @param token Address of the token to support
     */
    function addSupportedToken(address token) external onlyOwner {
        supportedTokens[token] = true;
    }
    
    /**
     * @dev Remove support for a token
     * @param token Address of the token to remove
     */
    function removeSupportedToken(address token) external onlyOwner {
        supportedTokens[token] = false;
    }
    
    /**
     * @dev Set bridge admin address
     * @param _bridgeAdmin New bridge admin address
     */
    function setBridgeAdmin(address _bridgeAdmin) external onlyOwner {
        bridgeAdmin = _bridgeAdmin;
    }
    
    /**
     * @dev Set minimum delay for security
     * @param _minDelay New minimum delay in seconds
     */
    function setMinDelay(uint256 _minDelay) external onlyOwner {
        minDelay = _minDelay;
    }
    
    /**
     * @dev Set maximum amount per transaction
     * @param _maxAmount New maximum amount
     */
    function setMaxAmount(uint256 _maxAmount) external onlyOwner {
        maxAmount = _maxAmount;
    }
    
    /**
     * @dev Lock tokens to initiate a bridge transfer
     * @param token Address of the token to lock
     * @param amount Amount of tokens to lock
     */
    function lockTokens(address token, uint256 amount) external nonReentrant {
        require(supportedTokens[token], "Token not supported");
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= maxAmount, "Amount exceeds maximum limit");
        
        // Transfer tokens from user to this contract
        IERC20(token).transferFrom(msg.sender, address(this), amount);
        
        // Increment nonce for this transaction
        nonce++;
        
        // Emit event for off-chain processing
        emit TokensLocked(
            msg.sender,
            token,
            amount,
            nonce,
            block.timestamp
        );
    }
    
    /**
     * @dev Unlock tokens (called by bridge admin after verification)
     * @param user Address of the user to unlock tokens for
     * @param token Address of the token to unlock
     * @param amount Amount of tokens to unlock
     * @param _nonce Nonce of the original lock transaction
     */
    function unlockTokens(
        address user,
        address token,
        uint256 amount,
        uint256 _nonce
    ) external {
        require(msg.sender == bridgeAdmin, "Only bridge admin");
        require(supportedTokens[token], "Token not supported");
        require(!processedNonces[_nonce], "Nonce already processed");
        require(amount > 0, "Amount must be greater than 0");
        
        // Mark nonce as processed
        processedNonces[_nonce] = true;
        
        // Transfer tokens to user
        IERC20(token).transfer(user, amount);
        
        // Emit event
        emit TokensUnlocked(
            user,
            token,
            amount,
            _nonce,
            block.timestamp
        );
    }
    
    /**
     * @dev Emergency function to withdraw tokens (only owner)
     * @param token Address of the token to withdraw
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}
