// Built-in sample course. It doubles as a live demo of the file format —
// and its content teaches you how to study with this app.
export const sampleCourse = {
  id: 'sample-learning-how-to-learn',
  title: 'Learning How to Learn',
  code: 'SAMPLE',
  description: 'A starter course about memory and study technique. Type it to see how Inkwell works.',
  addedAt: 0,
  lessons: [
    {
      title: 'How memory works',
      drills: [
        {
          text: 'Memory forms in three stages: encoding, consolidation, and retrieval.',
          note: 'Encoding happens while you study, consolidation happens mostly during sleep, and retrieval is what an exam actually tests.',
        },
        {
          text: 'Working memory holds only about four chunks of information at a time.',
          note: 'This is why cramming feels overwhelming: new material competes for a tiny buffer until it is moved into long-term memory.',
        },
        {
          text: 'A chunk is a group of items bound together by meaning, like a formula or a phrase.',
          note: 'Chunking is why experts seem to remember more. They hold the same four slots, but each slot carries a bigger unit.',
        },
        {
          text: 'Sleep is when the brain replays the day and strengthens new connections.',
          note: 'An all-nighter removes the consolidation step entirely, which is why crammed material evaporates within days.',
        },
        {
          text: 'Struggling to remember something strengthens it more than rereading it.',
          note: 'Psychologists call this a desirable difficulty. The effort of retrieval is the signal that tells the brain to keep the memory.',
        },
      ],
    },
    {
      title: 'Active recall',
      drills: [
        {
          text: 'Active recall means testing yourself instead of passively rereading notes.',
          note: 'Every drill in this app is an act of recall: your fingers reproduce the fact instead of your eyes skimming it.',
        },
        {
          text: 'Rereading creates an illusion of competence because the text feels familiar.',
          note: 'Familiarity is not the same as being able to produce the answer with the page closed.',
        },
        {
          text: 'In studies, one round of self-testing beats four rounds of rereading.',
          note: 'Karpicke and Roediger, 2008: retrieval practice roughly doubled long-term retention compared with repeated study.',
        },
        {
          text: 'The best question to ask after a lecture is: what can I write from memory?',
        },
      ],
    },
    {
      title: 'Spaced repetition',
      drills: [
        {
          text: 'Spacing study sessions over days beats one long session of the same length.',
          note: 'The spacing effect is one of the most replicated findings in learning research, first measured by Ebbinghaus in 1885.',
        },
        {
          text: 'The forgetting curve shows memory decaying fastest in the first day.',
          note: 'Reviewing just before you would forget resets the curve and makes it decay more slowly each time.',
        },
        {
          text: 'A good schedule is to review after one day, three days, then one week.',
        },
        {
          text: 'Ten minutes a day for a week beats seventy minutes the night before.',
          note: 'Same total time, completely different result. Come back to a course here a little every day rather than in one marathon.',
        },
      ],
    },
  ],
}
