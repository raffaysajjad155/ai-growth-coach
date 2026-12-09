import { Brackets, Terminal } from 'lucide-react'
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Brackets size={24} strokeWidth={2.2} />
        <i />
      </span>
      Growth<span className="brand-light">Coach</span>
    </div>
  )
}
export function Prompt() {
  return (
    <div className="prompt">
      <Terminal size={14} /> ./ai-growth-coach <b>--analyze</b>
    </div>
  )
}
