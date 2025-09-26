// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title BridgePolygon
 * @dev Bridge contract for Polygon side - mints wrapped tokens
 * This contract handles the "mint" side of the bridge mechanism
 */
contract BridgePolygon is ERC20, Ownable, ReentrancyGuard {
    // Events for tracking bridge operations
    event TokensMinted(
        address indexed user,
        uint256 amount,
        uint256 indexed nonce,
        uint256 timestamp
    );
    
    event TokensBurned(
        address indexed user,
        uint256 amount,
        uint256 indexed nonce,
        uint256 timestamp
    );
    
    // State variables
    mapping(uint256 => bool) public processedNonces;
    uint256 public nonce;
    uint256 public minDelay = 1 hours; // Minimum delay for security
    uint256 public maxAmount = 10000 * 10**18; // Maximum amount per transaction
    
    // Bridge admin address (for manual processing in MVP)
    address public bridgeAdmin;
    
    constructor() ERC20("WrappedTestToken", "wTEST") Ownable(msg.sender) {
        bridgeAdmin = msg.sender;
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
     * @dev Mint wrapped tokens (called by bridge admin after verification)
     * @param user Address of the user to mint tokens for
     * @param amount Amount of tokens to mint
     * @param _nonce Nonce of the original lock transaction
     */
    function mintTokens(
        address user,
        uint256 amount,
        uint256 _nonce
    ) external {
        require(msg.sender == bridgeAdmin, "Only bridge admin");
        require(!processedNonces[_nonce], "Nonce already processed");
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= maxAmount, "Amount exceeds maximum limit");
        
        // Mark nonce as processed
        processedNonces[_nonce] = true;
        
        // Mint wrapped tokens to user
        _mint(user, amount);
        
        // Emit event
        emit TokensMinted(
            user,
            amount,
            _nonce,
            block.timestamp
        );
    }
    
    /**
     * @dev Burn wrapped tokens to initiate reverse bridge transfer
     * @param amount Amount of tokens to burn
     */
    function burnTokens(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(amount <= maxAmount, "Amount exceeds maximum limit");
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");
        
        // Burn tokens from user
        _burn(msg.sender, amount);
        
        // Increment nonce for this transaction
        nonce++;
        
        // Emit event for off-chain processing
        emit TokensBurned(
            msg.sender,
            amount,
            nonce,
            block.timestamp
        );
    }
    
    /**
     * @dev Emergency function to mint tokens (only owner)
     * @param to Address to mint tokens to
     * @param amount Amount to mint
     */
    function emergencyMint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
