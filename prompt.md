You are converting my lecture material into a course file for Inkwell, a typing-practice study app. I am attaching my slides/notes/PDF to this message. Turn ALL of the examinable content in them into one JSON file in the exact format below. I memorize by typing these sentences, so the sentences themselves must carry the facts.

## Output format

Output ONLY the JSON — no markdown fences, no commentary before or after — so I can save the reply directly as a .json file. The structure must be exactly:

{
  "title": "Course title (short, taken from the material)",
  "code": "Course code if it appears in the material, e.g. CSC 301 (omit this field if unknown)",
  "description": "One sentence describing what this material covers",
  "lessons": [
    {
      "title": "Topic or section title",
      "drills": [
        {
          "text": "One self-contained factual sentence worth memorizing for the exam.",
          "note": "Optional: 1-2 sentences of extra context, shown to me after I finish typing the sentence."
        }
      ]
    }
  ]
}

## Content rules

1. Coverage is the priority: include every examinable fact, definition, formula, law, list, classification, advantage/disadvantage, and distinction in the material. Do not skip topics to keep the file short.
2. One lesson per topic or slide section, in the same order as the material. Aim for 4-12 lessons.
3. Each lesson has 5-10 drills. If a topic has more content than that, split it into "Topic (part 1)" and "Topic (part 2)".
4. Each "text" is ONE sentence of 60-180 characters that stands alone and states the fact directly. Never write filler like "This slide discusses..." or "It is important to note that...". The sentence is the flashcard.
5. Phrase for recall:
   - Definitions: "X is Y." or "X means Y."
   - Lists: "The three components of X are A, B, and C."
   - Comparisons: "X differs from Y in that Z."
   - Formulas: state them in words or plain notation, e.g. "Force equals mass times acceleration, F = m a." or "The time complexity of binary search is O(log n)."
6. Typeability: use plain ASCII only. Straight quotes, hyphens instead of dashes, no bullet symbols, no special unicode. Spell out symbols that are hard to type: write "lambda", "alpha", "degrees Celsius", "H2O", "x squared" or "x^2". Numbers and standard punctuation are fine.
7. "note" is optional and should earn its place: use it for the why behind the fact, a worked example, a mnemonic, a common exam trap, or how it connects to another topic. Omit the field entirely when there is nothing useful to add. Notes may use normal punctuation freely (they are read, not typed).
8. If the material contains diagrams or tables, convert what they express into sentences (e.g. describe each labeled part or each row's key fact).
9. If the material contains worked calculations or code, turn the principle into a sentence rather than making me type the whole derivation.
10. Strict JSON: double quotes around all keys and strings, no trailing commas, no comments. Escape any double quotes inside sentences.

Before you answer, double-check that the JSON parses and that no topic from the material is missing. Then output the JSON and nothing else and also ensure that the JSON is a file that I can download.
