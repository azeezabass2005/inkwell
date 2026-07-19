import { useRef, useState } from 'react'
import { validateCourse, courseStats } from '../lib/format.js'
import { saveCourse, deleteCourse, loadProgress } from '../lib/storage.js'
import { GENERATION_PROMPT } from '../lib/prompt.js'

const FORMAT_EXAMPLE = `{
  "title": "Operating Systems - Week 3",
  "code": "CSC 301",
  "description": "Process scheduling and deadlocks",
  "lessons": [
    {
      "title": "Process states",
      "drills": [
        {
          "text": "A process moves from ready to running when the scheduler dispatches it.",
          "note": "The five states are new, ready, running, waiting, and terminated."
        }
      ]
    }
  ]
}`

export default function Home({ courses, setCourses, onOpenCourse }) {
  const fileInputRef = useRef(null)
  const [importError, setImportError] = useState(null)
  const [copied, setCopied] = useState(false)
  const [dragging, setDragging] = useState(false)

  async function importFiles(fileList) {
    setImportError(null)
    const files = Array.from(fileList).filter(
      (f) => f.name.endsWith('.json') || f.type === 'application/json' || f.type === 'text/plain',
    )
    if (files.length === 0) {
      setImportError('Drop a .json course file. Use "Copy AI prompt" to generate one from your slides.')
      return
    }
    for (const file of files) {
      let parsed
      try {
        parsed = JSON.parse(await file.text())
      } catch {
        setImportError(`"${file.name}" is not valid JSON. Ask the AI to output raw JSON with no markdown fences.`)
        continue
      }
      const { course, error } = validateCourse(parsed)
      if (error) {
        setImportError(`"${file.name}": ${error}`)
        continue
      }
      setCourses(saveCourse(course))
    }
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(GENERATION_PROMPT)
    } catch {
      // Clipboard API can be unavailable on file:// - fall back to a prompt box.
      window.prompt('Copy the prompt below:', GENERATION_PROMPT)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function removeCourse(e, course) {
    e.stopPropagation()
    if (window.confirm(`Remove "${course.title}" and its progress?`)) {
      setCourses(deleteCourse(course.id))
    }
  }

  return (
    <div
      className={`page home ${dragging ? 'dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (e.target === e.currentTarget) setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        importFiles(e.dataTransfer.files)
      }}
    >
      <header className="masthead">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <h1>Inkwell</h1>
        </div>
        <p className="tagline">Type your course notes until they stick. Every keystroke is a rehearsal.</p>
      </header>

      <section className="pipeline" aria-label="How to add a course">
        <div className="pipeline-step">
          <span className="step-tag">Prompt</span>
          <p>Copy the generation prompt and paste it into any AI chat.</p>
          <button className="btn btn-primary" onClick={copyPrompt}>
            {copied ? 'Copied to clipboard' : 'Copy AI prompt'}
          </button>
        </div>
        <div className="pipeline-arrow" aria-hidden="true">→</div>
        <div className="pipeline-step">
          <span className="step-tag">Slides</span>
          <p>Attach your slide PDF or notes. The AI returns a .json course file.</p>
          <details className="format-details">
            <summary>See the file format</summary>
            <pre>{FORMAT_EXAMPLE}</pre>
          </details>
        </div>
        <div className="pipeline-arrow" aria-hidden="true">→</div>
        <div className="pipeline-step">
          <span className="step-tag">Type</span>
          <p>Add the file here, then drill it lesson by lesson.</p>
          <button className="btn" onClick={() => fileInputRef.current?.click()}>
            Add course file
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            multiple
            hidden
            onChange={(e) => {
              importFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
      </section>

      {importError && (
        <div className="import-error" role="alert">
          <span>{importError}</span>
          <button className="dismiss" onClick={() => setImportError(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <section className="library" aria-label="Your courses">
        <h2 className="library-title">Your courses</h2>
        <div className="card-grid">
          {courses.map((course) => {
            const { lessonCount, drillCount } = courseStats(course)
            const progress = loadProgress(course.id)
            const practiced = Object.keys(progress).length
            const pct = Math.round((practiced / lessonCount) * 100)
            return (
              <button key={course.id} className="course-card" onClick={() => onOpenCourse(course.id)}>
                <div className="card-top">
                  {course.code && <span className="course-code">{course.code}</span>}
                  <span
                    className="delete"
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${course.title}`}
                    onClick={(e) => removeCourse(e, course)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') removeCourse(e, course)
                    }}
                  >
                    ×
                  </span>
                </div>
                <h3>{course.title}</h3>
                {course.description && <p className="card-desc">{course.description}</p>}
                <div className="card-meta">
                  <span>
                    {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'} · {drillCount} drills
                  </span>
                  <span className="card-pct">{pct}%</span>
                </div>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </button>
            )
          })}
        </div>
        {courses.length === 0 && (
          <div className="empty-library">
            <p>No courses yet. Copy the prompt above, feed your slides to an AI, and drop the JSON file anywhere on this page.</p>
          </div>
        )}
      </section>

      {dragging && (
        <div className="drop-veil" aria-hidden="true">
          <span>Drop your course file</span>
        </div>
      )}
    </div>
  )
}
