// The prompt the user pastes into any AI chat together with their slides.
// prompt.md at the repo root is the single source of truth — it is both a
// copyable file and what the "Copy AI prompt" button puts on the clipboard.
import promptText from '../../prompt.md?raw'

export const GENERATION_PROMPT = promptText.trim()
