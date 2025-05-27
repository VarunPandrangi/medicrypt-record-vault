// src/components/RecordCard.tsx

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'

type RecordCardProps = {
  title: string
  notes: string
  ipfsHash: string
  timestamp: string
}

// Helper function to format timestamp
const formatTimestamp = (timestamp: string) => {
  const date = new Date(parseInt(timestamp) * 1000)
  return date.toLocaleString()
}

const RecordCard = ({ title, notes, ipfsHash, timestamp }: RecordCardProps) => {
  return (
    <Card className="bg-zinc-800 border-zinc-700">
      <CardHeader>
        <CardTitle className="text-zinc-100">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="notes" className="text-zinc-200">Notes</Label>
          <Textarea
            id="notes"
            className="bg-zinc-700 text-zinc-100"
            value={notes}
            disabled
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ipfsHash" className="text-zinc-200">IPFS Hash</Label>
          <Textarea
            id="ipfsHash"
            className="bg-zinc-700 text-zinc-100"
            value={ipfsHash}
            disabled
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="timestamp" className="text-zinc-200">Date Uploaded</Label>
          <InputTimestamp value={formatTimestamp(timestamp)} />
        </div>
      </CardContent>
    </Card>
  )
}

// Read-only timestamp input styled like others
const InputTimestamp = ({ value }: { value: string }) => (
  <div className="bg-zinc-700 text-zinc-100 rounded-md px-3 py-2 text-sm border border-zinc-600">
    {value}
  </div>
)

export default RecordCard
