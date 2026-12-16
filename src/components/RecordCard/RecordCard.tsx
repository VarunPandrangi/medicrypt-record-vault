import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

type RecordCardProps = {
  title: string;
  notes: string;
  ipfsHash: string;
  timestamp: bigint;
};

export default function RecordCard({ title, notes, ipfsHash, timestamp }: RecordCardProps) {
  const created = new Date(Number(timestamp) * 1000);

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
      </CardContent>
    </Card>
  );
}
