export type SummarizeRequest = {
  text: string
  maxWords: number
  maxKeywords: number
  useDiversity: boolean
}

export type SummarizeResponse = {
  summary: string
  summarySentences: string[]
  keywords: string[]
  originalWordCount: number
  summaryWordCount: number
  compressionRatio: number
}

export async function summarizeText(payload: SummarizeRequest): Promise<SummarizeResponse> {
  const response = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let message = 'Summarization failed.'
    try {
      const body = await response.json()
      message = body.error || body.detail || body.title || message
    } catch {
      // ignore parse errors
    }
    throw new Error(message)
  }

  return response.json()
}
