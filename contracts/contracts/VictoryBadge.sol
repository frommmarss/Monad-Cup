// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title VictoryBadge
 * @notice On-chain Victory Badge NFT for Monad Cup winners.
 *         Players who defeat the CPU in the Monad Cup Tactical Manager
 *         can mint a badge commemorating their victory.
 */
contract VictoryBadge is ERC721, Ownable {
    uint256 private _nextTokenId;

    struct Badge {
        uint256 playerScore;
        uint256 cpuScore;
        uint256 mintedAt;
        address player;
    }

    mapping(uint256 => Badge) public badges;
    mapping(address => uint256[]) private _playerBadges;

    event VictoryBadgeMinted(
        address indexed player,
        uint256 tokenId,
        uint256 playerScore,
        uint256 cpuScore
    );

    constructor() ERC721("Monad Cup Victory Badge", "MCVB") Ownable(msg.sender) {
        _nextTokenId = 1;
    }

    /**
     * @notice Mint a Victory Badge after winning a match.
     * @param playerScore The player's final score.
     * @param cpuScore The CPU's final score.
     */
    function mintVictoryBadge(uint256 playerScore, uint256 cpuScore) public {
        require(playerScore > cpuScore, "VictoryBadge: player must have won");

        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);

        badges[tokenId] = Badge({
            playerScore: playerScore,
            cpuScore: cpuScore,
            mintedAt: block.timestamp,
            player: msg.sender
        });

        _playerBadges[msg.sender].push(tokenId);

        emit VictoryBadgeMinted(msg.sender, tokenId, playerScore, cpuScore);
    }

    /**
     * @notice Get all badge token IDs owned by a player.
     * @param player The player's address.
     */
    function tokenOfOwnerByAddress(address player) public view returns (uint256[] memory) {
        return _playerBadges[player];
    }

    /**
     * @notice Get badge details by token ID.
     * @param tokenId The badge token ID.
     */
    function getBadge(uint256 tokenId) public view returns (Badge memory) {
        require(tokenId > 0 && tokenId < _nextTokenId, "VictoryBadge: invalid token ID");
        return badges[tokenId];
    }

    /**
     * @notice Get the total number of badges minted.
     */
    function totalMinted() public view returns (uint256) {
        return _nextTokenId - 1;
    }
}
