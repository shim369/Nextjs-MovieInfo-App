export const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
)
export const PlusIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5h2v14h-2zM5 11h14v2H5z" /></svg>
)
export const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z" /></svg>
)
export const SearchIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
)
export const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
)
export const ChevronIcon = ({ dir }: { dir: -1 | 1 }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={dir < 0 ? 'M15 5l-7 7 7 7' : 'm9 5 7 7-7 7'} /></svg>
)
