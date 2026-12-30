// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @notice PurrBytes — 10,000 generative pixel cats (Robinhood Chain).
/// Token IDs are 0-indexed (0..9999) to match the pre-generated metadata/images.
/// Public mint: 0.00064 ETH/token, max 3 per wallet. Urban Punk (UPO) holders
/// mint their first token free via a Merkle proof.
contract PurrBytes is ERC721Enumerable, Ownable2Step, ReentrancyGuard {
    uint256 public constant MAX_SUPPLY = 10_000;
    uint256 public constant MAX_PER_WALLET = 3;

    string private _baseTokenURI;
    uint256 public totalMinted;

    uint256 public price = 0.00064 ether;
    bytes32 public merkleRoot;
    bool public publicMintOpen;

    /// @notice Reveal state — until `revealed`, every token shows one of the pre-reveal can images.
    bool public revealed;
    /// @notice Pre-reveal metadata BASE URI (ends in "/"). tokenURI returns
    ///         preRevealURI + (tokenId % preRevealCount) + ".json" until reveal.
    string public preRevealURI;
    uint256 public preRevealCount = 12;

    /// @notice address => has already claimed the single free UPO-holder mint.
    mapping(address => bool) public freeMintClaimed;

    constructor(string memory baseURI_, bytes32 merkleRoot_) ERC721("PurrBytes", "PURR") Ownable(msg.sender) {
        _baseTokenURI = baseURI_;
        merkleRoot = merkleRoot_;
    }

    /// @notice Owner batch mint (reveal / airdrop). Mints tokenIds 0,1,2,...
    function mint(address to, uint256 amount) external onlyOwner {
        require(totalMinted + amount <= MAX_SUPPLY, "max supply");
        for (uint256 i = 0; i < amount; i++) {
            _mint(to, totalMinted);
            totalMinted++;
        }
    }

    /// @notice Public mint. UPO holders get their first token free (Merkle proof).
    function mintPublic(uint256 amount, bytes32[] calldata proof) external payable nonReentrant {
        require(publicMintOpen, "mint closed");
        require(amount > 0, "zero amount");
        require(totalMinted + amount <= MAX_SUPPLY, "max supply");
        require(balanceOf(msg.sender) + amount <= MAX_PER_WALLET, "max per wallet");

        uint256 paid = amount;
        if (!freeMintClaimed[msg.sender] && _isWhitelisted(proof)) {
            freeMintClaimed[msg.sender] = true;
            paid = amount - 1; // one free
        }
        require(msg.value == paid * price, "wrong payment");

        for (uint256 i = 0; i < amount; i++) {
            _mint(msg.sender, totalMinted);
            totalMinted++;
        }
    }

    function _isWhitelisted(bytes32[] calldata proof) internal view returns (bool) {
        return MerkleProof.verify(proof, merkleRoot, keccak256(abi.encodePacked(msg.sender)));
    }

    // ---------------------------------------------------------------------
    // Admin
    // ---------------------------------------------------------------------

    function setBaseURI(string memory newURI) external onlyOwner {
        _baseTokenURI = newURI;
    }

    function setPrice(uint256 newPrice) external onlyOwner {
        price = newPrice;
    }

    function setMerkleRoot(bytes32 newRoot) external onlyOwner {
        merkleRoot = newRoot;
    }

    function setPublicMintOpen(bool open) external onlyOwner {
        publicMintOpen = open;
    }

    function setPreRevealURI(string memory uri) external onlyOwner {
        preRevealURI = uri;
    }

    function setPreRevealCount(uint256 c) external onlyOwner {
        require(c > 0, "count must be > 0");
        preRevealCount = c;
    }

    /// @notice Reveal the collection — tokenURI switches from pre-reveal art to real art.
    function reveal() external onlyOwner {
        revealed = true;
    }

    function withdraw() external onlyOwner {
        (bool ok, ) = msg.sender.call{value: address(this).balance}("");
        require(ok, "withdraw failed");
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    /// @notice Metadata files are named "<tokenId>.json", so append the extension.
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        if (!revealed) {
            return string(abi.encodePacked(preRevealURI, Strings.toString(tokenId % preRevealCount), ".json"));
        }
        return string(abi.encodePacked(_baseURI(), Strings.toString(tokenId), ".json"));
    }
}
