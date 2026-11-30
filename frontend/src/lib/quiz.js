export function calculateScore(questions, answers) {
  return questions.reduce((score, question, index) => {
    const selected = answers[index]
    return typeof selected === 'string' &&
      selected.trim() === question.answer?.trim()
      ? score + 1
      : score
  }, 0)
}
