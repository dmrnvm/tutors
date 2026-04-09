"use client";

type FilterState = {
  subject: string;
  language: string;
  gradeLevel: string;
  maxRate: string;
};

type Props = {
  filters: FilterState;
  setFilters: (next: FilterState) => void;
  options: { subjects: string[]; languages: string[]; gradeLevels: string[] };
  onApply: () => void;
  onClear: () => void;
};

export default function FilterSidebar({ filters, setFilters, options, onApply, onClear }: Props) {
  return (
    <aside className="border border-gray-200 p-4 rounded-md space-y-4">
      <h2 className="font-bold">Filters</h2>
      <div className="space-y-2">
        <label>Subject</label>
        <select
          value={filters.subject}
          onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
          className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
        >
          <option value="">All</option>
          {options.subjects.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label>Language</label>
        <select
          value={filters.language}
          onChange={(e) => setFilters({ ...filters, language: e.target.value })}
          className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
        >
          <option value="">All</option>
          {options.languages.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label>Grade Level</label>
        <select
          value={filters.gradeLevel}
          onChange={(e) => setFilters({ ...filters, gradeLevel: e.target.value })}
          className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
        >
          <option value="">All</option>
          {options.gradeLevels.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label>Max Hourly Rate</label>
        <input
          type="number"
          min="0"
          value={filters.maxRate}
          onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
          className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
        />
      </div>
      <button type="button" onClick={onApply} className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
        Apply Filters
      </button>
      <button type="button" onClick={onClear} className="text-gray-500">
        Clear Filters
      </button>
    </aside>
  );
}
