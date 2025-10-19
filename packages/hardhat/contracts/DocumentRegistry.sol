//SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract DocumentRegistry {

    struct DocumentRecord {
        address issuer;
        uint256 anchoredAt;
        bool revoked;
    }

    mapping(bytes32 => DocumentRecord) public records;

    event DocumentAnchored(bytes32 documentHash, address issuer, uint256 anchoredAt);
    event DocumentRevoked(bytes32 documentHash, address issuer, uint256 revokedAt);

    function anchorDocument(bytes32 documentHash) public {
        require(records[documentHash].anchoredAt == 0, "Document already anchored");
        records[documentHash] = DocumentRecord(msg.sender, block.timestamp, false);
        emit DocumentAnchored(documentHash, msg.sender, block.timestamp);
    }

    function revokeDocument(bytes32 documentHash) public {
        require(records[documentHash].anchoredAt != 0, "Document not anchored");
        require(!records[documentHash].revoked, "Document already revoked");
        require(records[documentHash].issuer == msg.sender, "Only issuer can revoke document");
        records[documentHash].revoked = true;
        emit DocumentRevoked(documentHash, msg.sender, block.timestamp);
    }

    function isAnchored(bytes32 documentHash) external view returns (bool) {
        return records[documentHash].anchoredAt != 0;
    }

    function isRevoked(bytes32 documentHash) external view returns (bool) {
        return records[documentHash].revoked;
    }

}
