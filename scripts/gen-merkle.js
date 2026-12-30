// Generate the UPO-holder Merkle tree for the free-mint whitelist.
// Leaf = keccak256(abi.encodePacked(address)) — matches OpenZeppelin MerkleProof.
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const fs = require('fs');

const holders = JSON.parse(fs.readFileSync('/Users/bob/purrbytes-contracts/upo_holders.json'));

const rawLeaves = holders.map((a) => keccak256(Buffer.from(a.slice(2), 'hex')));
const tree = new MerkleTree(rawLeaves, keccak256, { sortPairs: true });

const root = tree.getHexRoot();
console.log('MERKLE_ROOT:', root);
console.log('holders:', holders.length);

const proofs = {};
holders.forEach((a, i) => {
  proofs[a] = tree.getHexProof(rawLeaves[i]);
});

fs.writeFileSync('/Users/bob/purrbytes-contracts/upo_proofs.json', JSON.stringify(proofs, null, 2));
fs.writeFileSync('/Users/bob/purrbytes-contracts/merkle_root.txt', root);
console.log('saved upo_proofs.json (', Object.keys(proofs).length, 'addresses ) + merkle_root.txt');
