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

    error InvalidRecordLength();

    event RecordUploaded(address indexed user, string ipfsHash, uint256 timestamp);

    function uploadRecord(string memory _title, string memory _notes, string memory _ipfsHash) external {
        uint256 titleLength = bytes(_title).length;
        uint256 referenceLength = bytes(_ipfsHash).length;
        if (titleLength == 0 || titleLength > 400 || bytes(_notes).length > 2000 ||
            referenceLength == 0 || referenceLength > 100) {
            revert InvalidRecordLength();
        }
        records[msg.sender].push(MedicalRecord(_title, _notes, _ipfsHash, block.timestamp));
        emit RecordUploaded(msg.sender, _ipfsHash, block.timestamp);
    }

    function getRecords(address user) external view returns (MedicalRecord[] memory) {
        return records[user];
    }
}
