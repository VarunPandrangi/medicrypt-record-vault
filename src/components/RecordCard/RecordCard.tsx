import { useId, useState } from 'react';
import { fingerprintFile } from '@/lib/fingerprint';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

type RecordCardProps = {
  title: string;
  notes: string;
  ipfsHash: string;
  timestamp: bigint;
};

export default function RecordCard({ title, notes, ipfsHash, timestamp }: RecordCardProps) {
  const created = new Date(Number(timestamp) * 1000);

  const inputId = useId();
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState('');
  const canVerify = /^sha256:0x[\da-f]{64}$/i.test(ipfsHash);

  async function verify(file: File) {
    setVerifying(true);
    setMessage('Checking fingerprint…');
    try {
      const fingerprint = await fingerprintFile(file);
      const matches = fingerprint.toLowerCase() === ipfsHash.toLowerCase();
      setMessage(matches ? 'This file matches the registered fingerprint.' : 'This file differs from the registered fingerprint.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not check the file.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <Card className="bg-zinc-800 border-zinc-700">
      <CardHeader>
        <CardTitle className="break-words">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="space-y-4 text-sm">
          {notes && (
            <div>
              <dt className="text-zinc-400">Notes</dt>
              <dd className="break-words whitespace-pre-wrap">{notes}</dd>
            </div>
          )}
          <div>
            <dt className="text-zinc-400">Content reference</dt>
            <dd className="break-all font-mono">{ipfsHash}</dd>
          </div>
          <div>
            <dt className="text-zinc-400">Registered</dt>
            <dd><time dateTime={created.toISOString()}>{created.toLocaleString()}</time></dd>
          </div>
        </dl>
        {canVerify && (
          <div className="mt-5 space-y-2 border-t border-zinc-700 pt-4">
            <Label htmlFor={inputId}>Verify a file against this record</Label>
            <Input
              id={inputId}
              type="file"
              disabled={verifying}
              aria-describedby={inputId + '-status'}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void verify(file);
              }}
            />
            <p id={inputId + '-status'} role="status" className="text-sm text-zinc-300">{message}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
