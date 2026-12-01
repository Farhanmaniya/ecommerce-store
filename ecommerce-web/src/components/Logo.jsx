import { Link } from 'react-router-dom'
import { STORE_NAME } from '../config'

function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#ece9e2" />
      <path d="M6 9L10.5 23L16 12L21.5 23L26 9" fill="none" stroke="#1b1a18" strokeWidth="2.5" />
    </svg>
  )
}

export default function Logo({ stacked = false }) {
  return (
    <Link
      to="/"
      className={stacked ? 'flex flex-col items-center gap-2.5' : 'inline-flex items-center gap-2.5'}
    >
      <LogoMark className={stacked ? 'h-10 w-10' : 'h-8 w-8'} />
      <span className="text-xl font-semibold tracking-tight">{STORE_NAME}</span>
    </Link>
  )
}