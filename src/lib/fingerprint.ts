import { toHex } from 'viem';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function fingerprintFile(file: File): Promise<string> {
  if (file.size < 1 || file.size > MAX_FILE_SIZE) {
    throw new Error('Choose a demo file between 1 byte and 10 MB.');
  }
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return 'sha256:' + toHex(new Uint8Array(digest));
}
