import type { AppTab } from '../types/ecosync';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  wide?: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'architecture', label: 'Solution' },
  { id: 'command', label: 'Use Case Demo' },
  { id: 'pitch', label: 'Pitch Brief' },
];

export function TopBar({ activeTab, onSelectTab, wide = true }: TopBarProps) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div
        className={`${
          wide ? 'max-w-[1860px] px-4 sm:px-5' : 'max-w-[1440px] px-6'
        } mx-auto h-16 flex items-center justify-between gap-8`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#command"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('command');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#0B1528] whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0064D2] rounded"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#0064D2" />
            <path
              d="M5.5 14.5C7.5 10.5 11.5 8 18.5 7.5"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M8.5 16.5C10.5 13.5 13.5 12 18.5 11.5"
              stroke="#00A9E0"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="17.5" cy="15.5" r="2" fill="#FFFFFF" />
          </svg>
          <span>EcoSync-NTN</span>
        </a>

        {/* Zone 2: 3 single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-5 text-base font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0064D2] ${
                  isActive
                    ? 'border-[#0064D2] text-[#0064D2]'
                    : 'border-transparent text-slate-600 hover:text-[#0B1528] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-slate-100 px-4 py-1.5 flex items-center gap-3 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#0064D2]/10 text-[#0064D2]'
                  : 'text-slate-600 hover:text-[#0B1528]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
