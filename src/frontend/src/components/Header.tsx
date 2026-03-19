import {
  BarChart2,
  Briefcase,
  Newspaper,
  Settings,
  TrendingUp,
  User,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: BarChart2, active: true },
  { label: "Screener", icon: TrendingUp, active: false },
  { label: "News", icon: Newspaper, active: false },
  { label: "Portfolio", icon: Briefcase, active: false },
  { label: "Account", icon: User, active: false },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[oklch(0.11_0.018_240/90%)] backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal/20 border border-teal/30 flex items-center justify-center">
            <Settings className="w-4 h-4 text-teal" />
          </div>
          <span className="font-display font-bold text-lg text-foreground tracking-tight">
            Stock<span className="text-teal">Mind</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              data-ocid={`nav.${item.label.toLowerCase()}.link`}
              className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors relative ${
                item.active
                  ? "text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
              {item.active && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-teal" />
              )}
            </button>
          ))}
        </nav>

        <div className="w-8" />
      </div>
    </header>
  );
}
