// filepath: c:\Users\josep\Documents\LastAttempt1\backend\src\config\ipfs.js
import { create } from 'kubo-rpc-client';

// Connect to a public IPFS gateway (Infura)
const ipfs = create({
  url: 'https://ipfs.infura.io:5001/api/v0',
  headers: {
    authorization: `Basic ${Buffer.from(
      `${process.env.INFURA_PROJECT_ID}:${process.env.INFURA_API_KEY}`
    ).toString('base64')}`
  }
});

export default ipfs;