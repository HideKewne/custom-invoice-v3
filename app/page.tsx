'use client'

import { useState, useEffect } from 'react'
import { FileText, Download, History, Send, Loader2, ExternalLink, Trash2, Mail } from 'lucide-react'
import { InvoiceResponse, InvoiceHistoryItem } from '@/lib/types'
import { generateId, formatDate } from '@/lib/utils'

export default function Home() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InvoiceResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<InvoiceHistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [emailAddress, setEmailAddress] = useState('')
  const [showEmailModal, setShowEmailModal] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('invoice-history')
    if (saved) {
      setHistory(JSON.parse(saved))
    }
  }, [])

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('invoice-history', JSON.stringify(history))
  }, [history])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || message.length < 10) {
      setError('Please provide a detailed invoice description (at least 10 characters)')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/n8n', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })

      const data: InvoiceResponse = await response.json()

      if (data.success && data.data) {
        setResult(data)
        // Add to history
        const historyItem: InvoiceHistoryItem = {
          id: generateId(),
          invoiceNumber: data.data.invoiceNumber,
          total: data.data.total,
          pdfUrl: data.data.pdfUrl,
          createdAt: new Date().toISOString(),
          request: message,
        }
        setHistory(prev => [historyItem, ...prev].slice(0, 50)) // Keep last 50
      } else {
        setError(data.error || 'Failed to generate invoice')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPdf = () => {
    if (result?.data?.pdfUrl) {
      window.open(result.data.pdfUrl, '_blank')
    }
  }

  const handleSendEmail = () => {
    if (result?.data?.pdfUrl && emailAddress) {
      // Open mailto with PDF link
      const subject = encodeURIComponent(`Invoice: ${result.data.invoiceNumber}`)
      const body = encodeURIComponent(
        `Please find attached your invoice.\n\nInvoice Number: ${result.data.invoiceNumber}\nTotal: ${result.data.total}\n\nDownload PDF: ${result.data.pdfUrl}\n\nBest regards,\nFaircom Enterprises`
      )
      window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`
      setShowEmailModal(false)
      setEmailAddress('')
    }
  }

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id))
  }

  const loadFromHistory = (item: InvoiceHistoryItem) => {
    setMessage(item.request)
    setShowHistory(false)
  }

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FileText className="w-10 h-10 text-invoice-accent" />
            <h1 className="text-3xl md:text-4xl font-bold text-invoice-accent-light">
              Faircom Invoice Generator
            </h1>
          </div>
          <p className="text-invoice-muted text-lg">
            Generate professional invoices with AI • European formatting • 21% VAT
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-invoice-accent">Create Invoice</h2>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <History className="w-4 h-4" />
                History ({history.length})
              </button>
            </div>

            {showHistory && history.length > 0 && (
              <div className="mb-4 max-h-48 overflow-y-auto bg-invoice-table-row rounded-lg p-3">
                {history.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 border-b border-invoice-accent/10 last:border-0"
                  >
                    <button
                      onClick={() => loadFromHistory(item)}
                      className="text-left flex-1 hover:text-invoice-accent transition-colors"
                    >
                      <div className="font-medium text-sm">{item.invoiceNumber}</div>
                      <div className="text-xs text-invoice-muted">
                        {item.total} • {formatDate(new Date(item.createdAt))}
                      </div>
                    </button>
                    <div className="flex gap-2">
                      <a
                        href={item.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 hover:text-invoice-accent"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-1 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label className="block mb-2 text-sm font-medium text-invoice-muted">
                Describe your invoice in natural language:
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Example: Create an invoice for ABC Company B.V. in Amsterdam for 10 hours of consulting at €75 per hour, and 5 hours of development at €95 per hour."
                className="input-field mb-4"
                rows={5}
                disabled={loading}
              />

              {error && (
                <div className="mb-4 p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-300 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || message.length < 10}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Invoice...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Generate Invoice
                  </>
                )}
              </button>
            </form>

            {/* Quick Examples */}
            <div className="mt-4 pt-4 border-t border-invoice-accent/20">
              <p className="text-xs text-invoice-muted mb-2">Quick examples:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Invoice for 5 hours consulting at €100/hr',
                  'ABC Corp: 10hr dev + 3hr support at €85/hr',
                  '8 hours coaching for XYZ B.V. at €120/hour',
                ].map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setMessage(example)}
                    className="text-xs px-2 py-1 bg-invoice-table-row rounded hover:bg-invoice-ribbon transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result Section */}
          <div className="card">
            <h2 className="text-xl font-semibold text-invoice-accent mb-4">Invoice Preview</h2>

            {loading && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 border-4 border-invoice-accent/30 border-t-invoice-accent rounded-full animate-spin mb-4" />
                <p className="text-invoice-muted">Generating your invoice...</p>
                <p className="text-xs text-invoice-muted mt-1">This may take a few seconds</p>
              </div>
            )}

            {!loading && !result && (
              <div className="flex flex-col items-center justify-center py-16 text-invoice-muted">
                <FileText className="w-16 h-16 mb-4 opacity-30" />
                <p>Your invoice preview will appear here</p>
              </div>
            )}

            {result?.data && (
              <div>
                {/* Invoice Info */}
                <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-invoice-table-row rounded-lg">
                  <div>
                    <p className="text-xs text-invoice-muted">Invoice Number</p>
                    <p className="font-bold text-invoice-accent">{result.data.invoiceNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-invoice-muted">Total</p>
                    <p className="font-bold text-invoice-highlight text-xl">{result.data.total}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mb-4">
                  <button
                    onClick={handleDownloadPdf}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Download PDF
                  </button>
                  <button
                    onClick={() => setShowEmailModal(true)}
                    className="btn-secondary flex items-center justify-center gap-2 px-4"
                  >
                    <Mail className="w-5 h-5" />
                  </button>
                </div>

                {/* HTML Preview */}
                <div className="invoice-preview overflow-hidden">
                  <iframe
                    srcDoc={result.data.html}
                    className="w-full h-[500px] border-0"
                    title="Invoice Preview"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Email Modal */}
        {showEmailModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="card max-w-md w-full">
              <h3 className="text-lg font-semibold text-invoice-accent mb-4">Send Invoice via Email</h3>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="recipient@example.com"
                className="input-field mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendEmail}
                  disabled={!emailAddress}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-8 text-invoice-muted text-sm">
          <p>Faircom Enterprises — Digital Invoicing Platform</p>
          <p className="mt-1 text-xs">European number formatting • 21% VAT • 14-day payment terms</p>
        </footer>
      </div>
    </main>
  )
}
