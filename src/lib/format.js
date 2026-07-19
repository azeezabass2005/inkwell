// The course file format:
// {
//   "title": "Course title",
//   "code": "CSC 301",            (optional)
//   "description": "One line",    (optional)
//   "lessons": [
//     {
//       "title": "Lesson title",
//       "drills": [
//         { "text": "A sentence worth memorizing.", "note": "Optional extra context." }
//       ]
//     }
//   ]
// }

// AI models love curly quotes, em dashes and non-breaking spaces — all of
// which are impossible or annoying to type. Flatten them to plain ASCII.
export function normalizeTypingText(text) {
  return text
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    .replace(/×/g, 'x')
    .replace(/\s+/g, ' ')
    .trim()
}

function slugify(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'course'
  )
}

// Validates a parsed course object. Returns { course } on success or
// { error } with a human-readable message on failure.
export function validateCourse(raw) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { error: 'The file must contain a single JSON object.' }
  }
  if (typeof raw.title !== 'string' || !raw.title.trim()) {
    return { error: 'The course needs a "title" (text).' }
  }
  if (!Array.isArray(raw.lessons) || raw.lessons.length === 0) {
    return { error: 'The course needs a "lessons" array with at least one lesson.' }
  }

  const lessons = []
  for (let i = 0; i < raw.lessons.length; i++) {
    const lesson = raw.lessons[i]
    const where = `Lesson ${i + 1}`
    if (typeof lesson !== 'object' || lesson === null) {
      return { error: `${where} must be an object.` }
    }
    if (typeof lesson.title !== 'string' || !lesson.title.trim()) {
      return { error: `${where} needs a "title".` }
    }
    if (!Array.isArray(lesson.drills) || lesson.drills.length === 0) {
      return { error: `${where} ("${lesson.title}") needs a "drills" array with at least one drill.` }
    }
    const drills = []
    for (let j = 0; j < lesson.drills.length; j++) {
      const drill = lesson.drills[j]
      const drillWhere = `${where}, drill ${j + 1}`
      if (typeof drill !== 'object' || drill === null) {
        return { error: `${drillWhere} must be an object with a "text" field.` }
      }
      if (typeof drill.text !== 'string' || !drill.text.trim()) {
        return { error: `${drillWhere} needs non-empty "text".` }
      }
      const text = normalizeTypingText(drill.text)
      if (!text) {
        return { error: `${drillWhere} has no typeable characters.` }
      }
      drills.push({
        text,
        note: typeof drill.note === 'string' && drill.note.trim() ? drill.note.trim() : null,
      })
    }
    lessons.push({ title: lesson.title.trim(), drills })
  }

  return {
    course: {
      id: `${slugify(raw.title)}-${Date.now().toString(36)}`,
      title: raw.title.trim(),
      code: typeof raw.code === 'string' ? raw.code.trim() : '',
      description: typeof raw.description === 'string' ? raw.description.trim() : '',
      addedAt: Date.now(),
      lessons,
    },
  }
}

export function courseStats(course) {
  const lessonCount = course.lessons.length
  const drillCount = course.lessons.reduce((n, l) => n + l.drills.length, 0)
  return { lessonCount, drillCount }
}
