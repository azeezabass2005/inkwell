import { sampleCourse } from '../data/sample.js'

const COURSES_KEY = 'inkwell-courses'
const PROGRESS_KEY = 'inkwell-progress'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadCourses() {
  const stored = read(COURSES_KEY, null)
  if (stored === null) {
    // First run: seed the library with the built-in sample course.
    write(COURSES_KEY, [sampleCourse])
    return [sampleCourse]
  }
  return stored
}

export function saveCourse(course) {
  const courses = loadCourses()
  courses.unshift(course)
  write(COURSES_KEY, courses)
  return courses
}

export function deleteCourse(courseId) {
  const courses = loadCourses().filter((c) => c.id !== courseId)
  write(COURSES_KEY, courses)
  const progress = read(PROGRESS_KEY, {})
  delete progress[courseId]
  write(PROGRESS_KEY, progress)
  return courses
}

// Progress shape: { [courseId]: { [lessonIndex]: { bestWpm, bestAccuracy, runs } } }
export function loadProgress(courseId) {
  return read(PROGRESS_KEY, {})[courseId] ?? {}
}

export function recordLessonResult(courseId, lessonIndex, { wpm, accuracy }) {
  const progress = read(PROGRESS_KEY, {})
  const forCourse = progress[courseId] ?? {}
  const prev = forCourse[lessonIndex] ?? { bestWpm: 0, bestAccuracy: 0, runs: 0 }
  forCourse[lessonIndex] = {
    bestWpm: Math.max(prev.bestWpm, wpm),
    bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
    runs: prev.runs + 1,
  }
  progress[courseId] = forCourse
  write(PROGRESS_KEY, progress)
  return forCourse
}
