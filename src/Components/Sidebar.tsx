import { Bookmark, Globe, Newspaper, Sparkles } from "lucide-react";

export type SidebarTab = "Feed" | "My Posts" | "Community" | "Saved";

interface SidebarProps {
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
}

const SIDEBAR_ITEMS: Array<{ label: SidebarTab; icon: typeof Newspaper }> = [
  { label: "Feed", icon: Newspaper },
  { label: "My Posts", icon: Sparkles },
  { label: "Community", icon: Globe },
  { label: "Saved", icon: Bookmark },
];

export default function Sidebar({ activeTab, onSelectTab }: SidebarProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-3 flex flex-col gap-1">
      {SIDEBAR_ITEMS.map(({ label, icon: Icon }) => {
        const isActive = activeTab === label;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onSelectTab(label)}
            className={`h-9 w-full px-3 rounded-xl flex items-center gap-3 text-xs font-bold transition-colors duration-200 cursor-pointer focus:outline-none ${
              isActive
                ? "bg-blue-50 text-blue-600"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
