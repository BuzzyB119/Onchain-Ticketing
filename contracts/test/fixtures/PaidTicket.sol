// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";

// Test example only: the smallest contract that follows every rule in contracts/rules.
// It proves the rules can go green. It is not the ticket contract and can't be deployed to a live network.
contract PaidTicket is ERC721, Ownable2Step {
    uint256 public immutable price;
    uint256 public immutable eventDate;
    bool public cancelled;
    uint256 internal lastId;

    event Deployed(uint256 price, uint256 eventDate);
    event Minted(address indexed to, uint256 indexed tokenId);
    event Cancelled();
    event Refunded(address indexed to, uint256 indexed tokenId);
    event Withdrawn(uint256 amount);

    constructor(uint256 price_, uint256 eventDate_) ERC721("Example", "EX") Ownable(msg.sender) {
        price = price_;
        eventDate = eventDate_;
        emit Deployed(price_, eventDate_);
    }

    function mint(address to) public payable virtual {
        require(to != address(0), "Cannot mint to zero address");
        require(msg.value == price, "Send the ticket price");
        require(!cancelled, "Event is cancelled");
        _mint(to, ++lastId);
        emit Minted(to, lastId);
    }

    function cancel() public virtual onlyOwner {
        require(block.timestamp < eventDate, "Event has started");
        cancelled = true;
        emit Cancelled();
    }

    function claimRefund(uint256 tokenId) public virtual {
        require(cancelled, "Event is not cancelled");
        require(ownerOf(tokenId) == msg.sender, "Not your ticket");
        _burn(tokenId);
        emit Refunded(msg.sender, tokenId);
        pay(msg.sender, price);
    }

    function withdraw() public virtual onlyOwner {
        require(!cancelled, "Event is cancelled");
        require(block.timestamp >= eventDate, "Event has not started");
        emit Withdrawn(address(this).balance);
        pay(owner(), address(this).balance);
    }

    function pay(address to, uint256 amount) internal {
        (bool ok,) = to.call{value: amount}("");
        require(ok, "Payment failed");
    }
}
