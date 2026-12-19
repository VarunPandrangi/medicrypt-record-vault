import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fingerprintFile } from '@/lib/fingerprint';

export function FingerprintCheck({ sampleReference }: { sampleReference: string }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [reference, setReference] = useState('');
  const [result, setResult] = useState<{ name: string; fingerprint: string; matches: boolean }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function check(candidate: File, expected: string) {
    const digest = expected.trim().toLowerCase().replace(/^(sha256:)?(0x)?/, '');
    setError('');
    setResult(undefined);
    if (!/^[0-9a-f]{64}$/.test(digest)) {
      setError('Enter a 64-character SHA-256 digest.');
      return;
    }
    setBusy(true);
    try {
      const fingerprint = await fingerprintFile(candidate);
      setResult({ name: candidate.name, fingerprint, matches: fingerprint === 'sha256:0x' + digest });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The file could not be checked.');
    } finally {
      setBusy(false);
    }
  }

  async function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (file && !busy) await check(file, reference);
  }

  async function example() {
    setError('');
    setResult(undefined);
    setBusy(true);
    try {
      const response = await fetch('/sample-record.txt');
      if (!response.ok) throw new Error('The sample file could not be loaded.');
      const candidate = new File([await response.blob()], 'sample-record.txt');
      if (fileInput.current) fileInput.current.value = '';
      setFile(undefined);
      setReference(sampleReference);
      await check(candidate, sampleReference);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The sample could not be checked.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="vault-check" onSubmit={compare}>
      <div className="vault-section-header">
        <div><h2>Compare a fingerprint</h2><p>Check a file against a reference you already trust.</p></div>
        <Button type="button" variant="outline" onClick={() => void example()} disabled={busy}>Run sample check</Button>
      </div>
      <div className="space-y-2">
        <Label htmlFor="check-file">File to check</Label>
        <Input ref={fileInput} id="check-file" type="file" required disabled={busy} onChange={event => {
          setError('');
          setFile(event.target.files?.[0]);
          setResult(undefined);
        }} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="check-reference">Expected SHA-256 fingerprint</Label>
        <Input id="check-reference" value={reference} required disabled={busy} onChange={event => {
          setError('');
          setReference(event.target.value);
          setResult(undefined);
        }} />
      </div>
      <div><Button disabled={busy || !file} type="submit">{busy ? 'Checking…' : 'Compare file'}</Button></div>
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {result && <div className="vault-proof" role="status">
        <strong>{result.matches ? 'Fingerprint matches' : 'Fingerprint differs'}</strong>
        <p className="break-all">Checked file · {result.name}</p>
        <code>{result.fingerprint}</code>
      </div>}
    </form>
  );
}
