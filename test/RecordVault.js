const { expect } = require("chai");

describe("RecordVault", function () {
  it("records the reference for the signer and keeps wallet lists separate", async function () {
    const [owner, otherWallet] = await ethers.getSigners();
    const vault = await ethers.deployContract("RecordVault");
    const title = "Synthetic checkup";
    const notes = "Fictional data";
    const reference = "sha256:0x" + "ab".repeat(32);

    await expect(vault.uploadRecord(title, notes, reference))
      .to.emit(vault, "RecordUploaded")
      .withArgs(owner.address, reference, (timestamp) => timestamp > 0n);

    const records = await vault.getRecords(owner.address);
    expect(records).to.have.lengthOf(1);
    expect(records[0].title).to.equal(title);
    expect(records[0].notes).to.equal(notes);
    expect(records[0].ipfsHash).to.equal(reference);
    expect(await vault.getRecords(otherWallet.address)).to.have.lengthOf(0);
    expect(await vault.connect(otherWallet).getRecords(owner.address)).to.have.lengthOf(1);
  });
  it("rejects missing references and oversized payloads", async function () {
    const vault = await ethers.deployContract("RecordVault");
    const [owner] = await ethers.getSigners();
    const reference = "sha256:0x" + "ab".repeat(32);
    for (const [title, notes, content] of [
      ["", "", reference],
      ["Title", "", ""],
      ["a".repeat(401), "", reference],
      ["Title", "a".repeat(2001), reference],
      ["Title", "", "a".repeat(101)],
    ]) {
      await expect(vault.uploadRecord(title, notes, content))
        .to.be.revertedWithCustomError(vault, "InvalidRecordLength");
    }
    expect(await vault.getRecords(owner.address)).to.have.lengthOf(0);
  });
});
