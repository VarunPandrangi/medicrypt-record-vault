'use client'

import { useState, useEffect } from "react"
import { uploadToIPFS } from "@/lib/pinataUpload"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useRecordContract } from "@/hooks/useRecordContract"
import RecordCard from "@/components/RecordCard/RecordCard"
import { useAccount } from "wagmi"

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<any[]>([])

  const contract = useRecordContract()
  const { address } = useAccount()

  useEffect(() => {
    const fetchRecords = async () => {
      if (!contract || !address) return
      try {
        const result = await contract.read.getRecords([address])
        setRecords(result)
      } catch (err) {
        console.error("Error fetching records:", err)
      }
    }

    fetchRecords()
  }, [contract, address])

  const handleSubmit = async () => {
    if (!file) return alert("Please select a file")

    setLoading(true)
    try {
      const res = await uploadToIPFS(file)
      console.log("Uploaded:", res)

      if (contract) {
        await contract.write.uploadRecord([title, notes, res.IpfsHash])
      }

      alert("✅ Upload complete!")

      setTitle("")
      setNotes("")
      setFile(null)

      const result = await contract.read.getRecords([address])
      setRecords(result)
    } catch (err) {
      console.error(err)
      alert("❌ Upload failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-900 text-zinc-100 px-4 py-12 md:px-12">
      <div className="max-w-4xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold leading-tight text-zinc-100">
          🛡️ MediCrypt: Own Your Health Records
        </h1>
        <p className="text-zinc-300 text-lg md:text-xl">
          Secure. Verifiable. Patient-controlled — powered by Blockchain & Zero Knowledge Privacy.
        </p>

        <div className="mt-6 flex justify-center">
          <div className="bg-zinc-800 px-6 py-4 rounded-xl shadow-md border border-zinc-700">
            <ConnectButton showBalance={false} />
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="max-w-3xl mx-auto mt-16">
        <Card className="bg-zinc-800 border-zinc-700">
          <CardHeader>
            <CardTitle className="text-zinc-100 text-2xl font-semibold">📤 Upload Medical Record</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid w-full items-center gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-zinc-200 font-medium">Record Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-zinc-700 text-zinc-100"
                  placeholder="e.g., MRI Brain Scan, 2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-zinc-200 font-medium">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-zinc-700 text-zinc-100"
                  placeholder="Mention doctor, diagnosis, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file" className="text-zinc-200 font-medium">Upload File</Label>
                <Input
                  id="file"
                  type="file"
                  className="bg-zinc-700 text-zinc-100 file:text-white"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>
              <Button className="w-full mt-4" onClick={handleSubmit} disabled={loading}>
                {loading ? "Uploading..." : "Submit & Store"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Records Section */}
      <div className="max-w-4xl mx-auto mt-20">
        <h2 className="text-2xl font-bold text-zinc-100 mb-8">📂 Your Medical Records</h2>
        <div className="space-y-6">
          {records.length === 0 ? (
            <p className="text-zinc-400">No records uploaded yet.</p>
          ) : (
            records.map((record, index) => (
              <RecordCard
                key={index}
                title={record.title}
                notes={record.notes}
                ipfsHash={record.ipfsHash}
                timestamp={record.timestamp.toString()}
              />
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-sm text-zinc-500 mt-24">
        Built by Team Backlogged
      </footer>
    </main>
  )
}
