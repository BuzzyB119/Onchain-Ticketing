// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface ITicket {
    function mint(address to) external payable;
    function claimRefund(uint256 tokenId) external;
}

// Test example only: a buyer that is a contract. It either rejects money, or asks for its refund again while being paid.
contract TrickyBuyer {
    bool private immutable again;
    ITicket private ticket;
    uint256 private id;

    constructor(bool again_) { again = again_; }

    function buy(ITicket ticket_) external payable { ticket_.mint{value: msg.value}(address(this)); }

    function claim(ITicket ticket_, uint256 id_) external {
        (ticket, id) = (ticket_, id_);
        ticket_.claimRefund(id_);
    }

    receive() external payable {
        require(again, "No money, thanks");
        try ticket.claimRefund(id) {} catch {}
    }
}
