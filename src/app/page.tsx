'use client';

import { ArrowDownToLine, Fingerprint, ShieldCheck } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { useState, type FormEvent } from 'react';
import { hardhat } from 'viem/chains';
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import RecordCard from '@/components/RecordCard/RecordCard';
import { StudioScene } from '@/components/StudioScene';
import { FingerprintCheck } from '@/components/FingerprintCheck';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '@/lib/constants';
import { fingerprintFile } from '@/lib/fingerprint';

const EMPTY_DRAFT = { title: '', notes: '', reference: '' };
const SAMPLE_DRAFT = {
  title: 'Synthetic checkup summary',
  notes: 'Fictional record for the MediCrypt demo.',
  reference: 'sha256:0x423ff3e2a9f0e502b2a8dabbf861846f98998389dcfd1a5feddbe452986a5f12',
};
const REFERENCE_PATTERN = /^(?:sha256:0x[\da-f]{64}|Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,99})$/;

export default function Home() {
  const [workspaceTab, setWorkspaceTab] = useState('verify');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [file, setFile] = useState<File>();
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const { address, chainId, isConnected } = useAccount();
  const connection = useConnect();
  const { disconnect } = useDisconnect();
  const chainSwitch = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient({ chainId: hardhat.id });
  const walletConnector = connection.connectors.find((connector) => connector.id !== 'injected')
    ?? connection.connectors[0];
  const isLocalChain = isConnected && chainId === hardhat.id;
  const isReady = Boolean(CONTRACT_ADDRESS && address && isLocalChain);

  const records = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: address ? [address] : undefined,
    chainId: hardhat.id,
    query: { enabled: isReady, retry: false },
  });

  function resetFile() {
    setFile(undefined);
    setFileInputKey((key) => key + 1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isReady || !address || !CONTRACT_ADDRESS || !publicClient || isSubmitting) return;

    const title = draft.title.trim();
    let reference = draft.reference.trim();
    if (!title || Boolean(file) === Boolean(reference)) {
      setFeedback({ text: 'Enter a title and choose either a file or a content reference.', error: true });
      return;
    }
    if (reference && !REFERENCE_PATTERN.test(reference)) {
      setFeedback({ text: 'Enter a base32 or CIDv0 IPFS reference, or a SHA-256 fingerprint.', error: true });
      return;
    }

    setIsSubmitting(true);
    setFeedback(undefined);
    try {
      if (file) reference = await fingerprintFile(file);

      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'uploadRecord',
        args: [title, draft.notes.trim(), reference],
        account: address,
        chainId: hardhat.id,
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== 'success') {
        setFeedback({ text: 'The transaction reverted. Your draft is available to retry.', error: true });
        return;
      }

      setDraft(EMPTY_DRAFT);
      resetFile();
      setFeedback({ text: 'Record confirmed on the local chain.', error: false });
      await records.refetch();
    } catch (error) {
      setFeedback({
        text: error instanceof Error ? error.message.split('\n')[0] : 'The record could not be confirmed.',
        error: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="vault-shell">
      <header className="vault-bar">
        <span className="vault-brand"><ShieldCheck size={25} aria-hidden="true" /> MediCrypt</span>
        <div className="vault-wallet">
          {isConnected ? (
            <>
              <span className="vault-address" title={address}>{address?.slice(0, 6)}…{address?.slice(-4)}</span>
              <Button variant="outline" onClick={() => disconnect()}>Disconnect</Button>
            </>
          ) : (
            <Button
              disabled={connection.isPending || !walletConnector}
              onClick={() => walletConnector && connection.connect({ connector: walletConnector })}
            >
              {connection.isPending ? 'Connecting…' : 'Connect browser wallet'}
            </Button>
          )}
          {isConnected && !isLocalChain && (
            <Button
              variant="outline"
              disabled={chainSwitch.isPending}
              onClick={() => chainSwitch.switchChain({ chainId: hardhat.id })}
            >
              Switch to Hardhat
            </Button>
          )}
        </div>
      </header>
      <section className="vault-hero" aria-labelledby="vault-heading">
        <div>
          <p className="vault-caption">Local Ethereum vault</p>
          <h1 id="vault-heading">Check if a <em>file changed.</em></h1>
          <p>Compare a document’s SHA-256 fingerprint locally or register a reference on the Hardhat vault.</p>
          <a className="vault-download" href="/sample-record.txt" download>
            <ArrowDownToLine size={17} aria-hidden="true" /> Download the synthetic file
          </a>
        </div>
        <div className="vault-diagram" aria-hidden="true">
          <StudioScene className="vault-optics">
            <div className="vault-optics-rig">
              <div className="vault-glass vault-glass-back" />
              <div className="vault-glass vault-glass-mid" />
              <div className="vault-glass vault-glass-front">
                <Fingerprint size={104} strokeWidth={.75} />
                <div className="vault-scan" />
              </div>
            </div>
          </StudioScene>
          <span>FILE → SHA-256 → RECORD</span>
        </div>
      </section>
      <div className="vault-notice">
        <p>Use fictional data. Anyone with chain access can read titles, notes, and references.</p>
        {(connection.error || chainSwitch.error) && (
          <p role="alert" className="text-sm text-red-300">
            {(connection.error || chainSwitch.error)?.message.split('\n')[0]}
          </p>
        )}
        {!CONTRACT_ADDRESS && (
          <p className="text-sm text-zinc-300">
            Deploy RecordVault and set NEXT_PUBLIC_RECORD_VAULT_ADDRESS to enable registration.
          </p>
        )}
      </div>

      <div className="vault-workspace">
      <Tabs.Root className="vault-tools" value={workspaceTab} onValueChange={setWorkspaceTab}>
        <Tabs.List className="vault-tabs" aria-label="Vault tools">
          <Tabs.Trigger value="verify">Compare fingerprint</Tabs.Trigger>
          <Tabs.Trigger value="register">Register a record</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="verify">
          <FingerprintCheck sampleReference={SAMPLE_DRAFT.reference} />
        </Tabs.Content>
        <Tabs.Content value="register">
      <Card className="vault-panel">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle><h2 className="text-xl">Register a record</h2></CardTitle>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => { setDraft(SAMPLE_DRAFT); resetFile(); }}
          >
            Use sample data
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            <fieldset disabled={isSubmitting} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" required maxLength={100} value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea id="notes" maxLength={500} value={draft.notes}
                  onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sample-file">File to fingerprint</Label>
                  <Input id="sample-file" key={fileInputKey} type="file"
                    onChange={(event) => setFile(event.target.files?.[0])} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reference">Or enter a content reference</Label>
                  <Input id="reference" maxLength={100} placeholder="IPFS CID or SHA-256 fingerprint"
                    value={draft.reference}
                    onChange={(event) => setDraft({ ...draft, reference: event.target.value })} />
                </div>
              </div>
            </fieldset>
            <Button type="submit" disabled={!isReady || isSubmitting || records.isError}>
              {isSubmitting ? 'Waiting for confirmation…' : 'Register on chain'}
            </Button>
            {feedback && (
              <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'text-red-300' : 'text-violet-300'}>
                {feedback.text}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
        </Tabs.Content>
      </Tabs.Root>

      <section className="vault-records min-w-0 space-y-4" aria-labelledby="wallet-records">
        <h2 id="wallet-records" className="text-xl font-semibold">Wallet records</h2>
        <dl className="vault-session">
          <div><dt>Network</dt><dd>{isLocalChain ? 'Hardhat · 31337' : 'Hardhat required for registration'}</dd></div>
          <div><dt>Record vault</dt><dd>{CONTRACT_ADDRESS ? 'Configured' : 'Awaiting local deployment'}</dd></div>
          {records.data && <div><dt>Records</dt><dd>{records.data.length}</dd></div>}
        </dl>
        {!isReady && <p className="text-zinc-400">Connect to the configured vault to see your records.</p>}
        {isReady && records.isPending && <p role="status" className="text-zinc-400">Loading records…</p>}
        {isReady && records.isError && (
          <div className="flex flex-wrap items-center gap-3">
            <p role="alert" className="text-red-300">Unable to read RecordVault. Check the local node and contract address.</p>
            <Button variant="outline" onClick={() => void records.refetch()}>Retry</Button>
          </div>
        )}
        {isReady && records.data?.length === 0 && <p className="text-zinc-400">This wallet has no records yet.</p>}
        {isReady && records.data?.map((record, index) => (
          <RecordCard key={address + '-' + String(record.timestamp) + '-' + index} {...record} />
        ))}
      </section>
      </div>
      <footer className="mt-12 border-t border-zinc-700 pt-6 text-sm text-zinc-400">Built by Team Backlogged</footer>
    </main>
  );
}
