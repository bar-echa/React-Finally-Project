import { languages } from "../services/translations";

export default function LanguagePicker({ language, onChange, className = "" }) {
  return (
    <label className={`language-picker ${className}`.trim()}>
      <span className="sr-only">Language</span>
      <select
        aria-label="Language"
        value={language}
        onChange={(event) => onChange(event.target.value)}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} value={code}>{name}</option>
        ))}
      </select>
    </label>
  );
}
