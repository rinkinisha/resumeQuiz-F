export default function FormattedText({ children }) {
  const parts = String(children ?? '').split(/(\*\*.*?\*\*|\n)/g)

  return parts.map((part, index) => {
    if (part === '\n') return <br key={index} />
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    return <span key={index}>{part}</span>
  })
}
