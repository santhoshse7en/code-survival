export interface LanguageOption {
  id: string
  label: string
}

interface LanguageSelectProps {
  language: string
  languageOptions: LanguageOption[]
  onLanguageChange: (id: string) => void
}

/**
 * Fixed to the top-right corner rather than stacked in the header — it's a
 * setting, not gameplay feedback, and doesn't need to compete with the
 * timer for attention during a run.
 */
export function LanguageSelect({
  language,
  languageOptions,
  onLanguageChange,
}: LanguageSelectProps) {
  return (
    <select
      id="language-select"
      aria-label="Language"
      value={language}
      onChange={(event) => onLanguageChange(event.target.value)}
      className="fixed top-4 right-4 z-20 rounded-md border border-white/10 bg-neutral-900 px-3 py-1 text-sm text-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-500"
    >
      {languageOptions.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
