// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract RecordVault {
    struct MedicalRecord {
        string title;
        string notes;
        string ipfsHash;
        uint256 timestamp;
    }

    mapping(address => MedicalRecord[]) public records;

    event RecordUploaded(address indexed user, string ipfsHash, uint256 timestamp);

    function uploadRecord(string memory _title, string memory _notes, string memory _ipfsHash) external {
        records[msg.sender].push(MedicalRecord(_title, _notes, _ipfsHash, block.timestamp));
        emit RecordUploaded(msg.sender, _ipfsHash, block.timestamp);
    }

    function getRecords(address user) external view returns (MedicalRecord[] memory) {
        return records[user];
    }
}
