// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./PaidTicket.sol";

// Each contract here breaks one rule on purpose. contracts/rules must reject every one of them.
// The `^` in this file's pragma is one of the mistakes.

contract BadLooseCompiler is PaidTicket(1, 1) {}

contract BadSafeMint is PaidTicket(1, 1) {
    function mint(address to) public payable override { _safeMint(to, ++lastId); emit Minted(to, lastId); }
}

contract BadHomemade { constructor() {} }

contract BadOwnable is ERC721, Ownable { constructor() ERC721("", "") Ownable(msg.sender) {} }

contract BadSilentMint is PaidTicket(1, 1) {
    function mint(address to) public payable override { require(to != address(0), "zero"); _mint(to, ++lastId); }
}

contract BadUncheckedInput is PaidTicket(1, 1) {
    function mint(address to) public payable override { _mint(to, ++lastId); emit Minted(to, lastId); }
}

contract BadManyEvents is PaidTicket(1, 1) {
    function mint(uint256 eventId, address to) public payable { require(to != address(0), "zero"); _mint(to, ++lastId); emit Minted(to, eventId); }
}

contract BadFreeMint is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function mint(address to) public payable override { _mint(to, ++lastId); }
}

contract BadOwnerOnlyMint is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function mint(address to) public payable override onlyOwner { super.mint(to); }
}

contract BadEarlyWithdraw is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function withdraw() public override onlyOwner { require(!cancelled && block.timestamp >= eventDate - 1); pay(owner(), address(this).balance); }
}

contract BadWithdrawAfterCancel is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function withdraw() public override onlyOwner { require(block.timestamp >= eventDate); pay(owner(), address(this).balance); }
}

contract BadNoRefund is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function claimRefund(uint256 tokenId) public override { require(cancelled && ownerOf(tokenId) == msg.sender); _burn(tokenId); }
}

contract BadDoubleRefund is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function claimRefund(uint256 tokenId) public override { require(cancelled && ownerOf(tokenId) == msg.sender); pay(msg.sender, price); }
}

contract BadSaleAfterCancel is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function mint(address to) public payable override { require(msg.value == price); _mint(to, ++lastId); }
}

contract BadLateByOne is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function withdraw() public override onlyOwner { require(!cancelled && block.timestamp > eventDate); pay(owner(), address(this).balance); }
}

contract BadAnyoneCancels is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function cancel() public override { require(block.timestamp < eventDate); cancelled = true; }
}

contract BadCancelAfterWithdraw is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function cancel() public override onlyOwner { cancelled = true; }
}

contract BadLostRefund is PaidTicket {
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function claimRefund(uint256 tokenId) public override {
        require(cancelled && ownerOf(tokenId) == msg.sender);
        _burn(tokenId);
        (bool ok,) = msg.sender.call{value: price}("");
        ok; // ignored
    }
}

contract BadReentrantRefund is PaidTicket {
    mapping(uint256 => bool) private refunded;
    constructor(uint256 p, uint256 d) PaidTicket(p, d) {}
    function claimRefund(uint256 tokenId) public override {
        require(cancelled && ownerOf(tokenId) == msg.sender && !refunded[tokenId]);
        pay(msg.sender, price);
        refunded[tokenId] = true;
    }
}
