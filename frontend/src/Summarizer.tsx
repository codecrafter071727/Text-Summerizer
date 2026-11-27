import { useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { summarizeText, type SummarizeResponse } from './api'
import { SAMPLE_ARTICLE } from './sample'
import Seo from './components/Seo'

type LengthPreset = 'short' | 'medium' | 'long' | 'custom'

function countWords(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

function wordsForPreset(preset: Exclude<LengthPreset, 'custom'>, sourceWords: number) {
  const ratio = preset === 'short' ? 0.15 : preset === 'medium' ? 0.25 : 0.4
  const target = Math.round(sourceWords * ratio)
  return Math.min(500, Math.max(20, target || (preset === 'short' ? 60 : preset === 'medium' ? 100 : 160)))
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function Summarizer() {
  const [text, setText] = useState(SAMPLE_ARTICLE)
  const [maxWords, setMaxWords] = useState(100)
  const [maxKeywords, setMaxKeywords] = useState(12)
  const [useDiversity, setUseDiversity] = useState(true)
  const [preset, setPreset] = useState<LengthPreset>('medium')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<'summary' | 'keywords' | 'all' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SummarizeResponse | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLElement>(null)

  const wordCount = useMemo(() => countWords(text), [text])
  const charCount = text.length

  function applyPreset(next: Exclude<LengthPreset, 'custom'>) {
    setPreset(next)
    setMaxWords(wordsForPreset(next, wordCount || 400))
  }

  function onMaxWordsChange(value: number) {
    setPreset('custom')
    setMaxWords(value)
  }

  async function readFile(file: File) {
    if (!file.type.startsWith('text/') && !/\.(txt|md|markdown|csv)$/i.test(file.name)) {
      setError('Please upload a .txt or .md file.')
      return
    }

    const content = await file.text()
    setText(content)
    setResult(null)
    setError(null)
    setCopied(null)

    if (preset !== 'custom') {
      setMaxWords(wordsForPreset(preset, countWords(content) || 400))
    }
  }

  async function onSubmit(event?: FormEvent) {
    event?.preventDefault()
    setError(null)
    setCopied(null)

    if (!text.trim()) {
      setError('Paste some text to summarize.')
      return
    }

    setLoading(true)
    try {
      const data = await summarizeText({
        text,
        maxWords,
        maxKeywords,
        useDiversity,
      })
      setResult(data)
      window.setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 50)
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function onTextKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      void onSubmit()
    }
  }

  function loadSample() {
    setText(SAMPLE_ARTICLE)
    setError(null)
    if (preset !== 'custom') {
      setMaxWords(wordsForPreset(preset, countWords(SAMPLE_ARTICLE)))
    }
  }

  function clearAll() {
    setText('')
    setResult(null)
    setError(null)
    setCopied(null)
  }

  async function copyValue(kind: 'summary' | 'keywords' | 'all') {
    if (!result) return

    const value =
      kind === 'summary'
        ? result.summary
        : kind === 'keywords'
          ? result.keywords.join(', ')
          : [
              'Summary',
              result.summary,
              '',
              `Keywords: ${result.keywords.join(', ')}`,
              '',
              `Stats: ${result.summaryWordCount}/${result.originalWordCount} words (${Math.round(result.compressionRatio * 100)}% kept)`,
            ].join('\n')

    await navigator.clipboard.writeText(value)
    setCopied(kind)
    window.setTimeout(() => setCopied(null), 1600)
  }

  function downloadSummary() {
    if (!result) return
    const content = [
      'TextSummarizer export',
      '====================',
      '',
      result.summary,
      '',
      `Keywords: ${result.keywords.join(', ')}`,
      `Original words: ${result.originalWordCount}`,
      `Summary words: ${result.summaryWordCount}`,
      `Compression: ${Math.round(result.compressionRatio * 100)}%`,
      '',
    ].join('\n')
    downloadText('summary.txt', content)
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) void readFile(file)
    event.target.value = ''
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) void readFile(file)
  }

  return (
    <div className="shell">
      <Seo
        title="Summarizer"
        description="Paste text or upload a file to get an extractive summary and keywords, free and with no account."
        path="/app"
      />
      <nav className="app-topnav" aria-label="Breadcrumb">
        <Link to="/">← Home</Link>
      </nav>
      <header className="hero">
        <Link className="brand brand-btn" to="/">
          TextSummarizer
        </Link>
        <p className="lede">
          Distill long documents into a precise brief and the keywords that matter.
        </p>
      </header>

      <main className="stage">
        <form className="panel input-panel" onSubmit={onSubmit}>
          <div className="panel-bar">
            <div>
              <h2>Input</h2>
              <p>
                {wordCount.toLocaleString()} words · {charCount.toLocaleString()} chars
              </p>
            </div>
            <div className="bar-actions">
              <button type="button" className="text-btn" onClick={() => fileInputRef.current?.click()}>
                Upload
              </button>
              <button type="button" className="text-btn" onClick={loadSample}>
                Sample
              </button>
              <button type="button" className="text-btn" onClick={clearAll}>
                Clear
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.markdown,.csv,text/plain"
            hidden
            onChange={onFileChange}
          />

          <div
            className={`dropzone ${dragging ? 'is-dragging' : ''}`}
            onDragEnter={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(event) => {
              event.preventDefault()
              setDragging(false)
            }}
            onDrop={onDrop}
          >
            <textarea
              id="source-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onTextKeyDown}
              placeholder="Paste an article, report, transcript, or notes… or drop a .txt/.md file here"
              rows={14}
              spellCheck
            />
          </div>

          <div className="preset-row" role="group" aria-label="Summary length">
            <button
              type="button"
              className={`preset-btn ${preset === 'short' ? 'is-active' : ''}`}
              onClick={() => applyPreset('short')}
            >
              Short
            </button>
            <button
              type="button"
              className={`preset-btn ${preset === 'medium' ? 'is-active' : ''}`}
              onClick={() => applyPreset('medium')}
            >
              Medium
            </button>
            <button
              type="button"
              className={`preset-btn ${preset === 'long' ? 'is-active' : ''}`}
              onClick={() => applyPreset('long')}
            >
              Long
            </button>
          </div>

          <div className="toolbar">
            <label className="control">
              <span>Words</span>
              <input
                type="number"
                min={20}
                max={500}
                value={maxWords}
                onChange={(e) => onMaxWordsChange(Number(e.target.value) || 100)}
              />
            </label>

            <label className="control">
              <span>Keywords</span>
              <input
                type="number"
                min={3}
                max={30}
                value={maxKeywords}
                onChange={(e) => setMaxKeywords(Number(e.target.value) || 12)}
              />
            </label>

            <label className="switch">
              <input
                type="checkbox"
                checked={useDiversity}
                onChange={(e) => setUseDiversity(e.target.checked)}
              />
              <span>Diverse sentences</span>
            </label>

            <button type="submit" className="cta" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden />
                  Working
                </>
              ) : (
                'Summarize'
              )}
            </button>
          </div>

          <p className="hint">Tip: press Ctrl/Cmd + Enter to summarize.</p>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </form>

        <section
          ref={outputRef}
          className={`panel output-panel ${result ? 'has-result' : ''}`}
          aria-live="polite"
        >
          {!result ? (
            <div className="placeholder">
              <h2>Output</h2>
              <p>
                Your summary, compression stats, and keywords will show up here. Upload a
                file or paste text to begin.
              </p>
            </div>
          ) : (
            <div className="result">
              <div className="panel-bar">
                <div>
                  <h2>Output</h2>
                  <p>
                    {result.summaryWordCount} of {result.originalWordCount} words ·{' '}
                    {Math.round(result.compressionRatio * 100)}% kept
                  </p>
                </div>
                <div className="bar-actions">
                  <button type="button" className="text-btn" onClick={() => void copyValue('summary')}>
                    {copied === 'summary' ? 'Copied' : 'Copy summary'}
                  </button>
                  <button type="button" className="text-btn" onClick={() => void copyValue('keywords')}>
                    {copied === 'keywords' ? 'Copied' : 'Copy keywords'}
                  </button>
                  <button type="button" className="text-btn" onClick={() => void copyValue('all')}>
                    {copied === 'all' ? 'Copied' : 'Copy all'}
                  </button>
                  <button type="button" className="text-btn" onClick={downloadSummary}>
                    Download
                  </button>
                </div>
              </div>

              <div className="metrics">
                <div>
                  <span>Original</span>
                  <strong>{result.originalWordCount}</strong>
                </div>
                <div>
                  <span>Summary</span>
                  <strong>{result.summaryWordCount}</strong>
                </div>
                <div>
                  <span>Compression</span>
                  <strong>{Math.round(result.compressionRatio * 100)}%</strong>
                </div>
              </div>

              <article className="summary">
                <h3>Summary</h3>
                <p>{result.summary}</p>
              </article>

              <div className="keywords">
                <h3>Keywords</h3>
                <ul>
                  {result.keywords.map((keyword) => (
                    <li key={keyword}>{keyword}</li>
                  ))}
                </ul>
              </div>

              {result.summarySentences.length > 1 && (
                <div className="sentences">
                  <h3>Selected sentences</h3>
                  <ol>
                    {result.summarySentences.map((sentence, index) => (
                      <li key={`${index}-${sentence.slice(0, 24)}`}>{sentence}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="foot">
        <span>TextRank + semantic embeddings · runs on our own servers</span>
        <span>
          <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
        </span>
      </footer>
    </div>
  )
}
