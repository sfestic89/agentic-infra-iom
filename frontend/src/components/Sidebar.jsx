import {
  ShieldCheck,
  Cloud,
  WalletCards,
  Route,
  Code2,
  LayoutDashboard,
  FileText,
  Settings,
  Sparkles,
} from "lucide-react";

const navItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Landing Zone", icon: Cloud },
  { name: "Security", icon: ShieldCheck },
  { name: "FinOps", icon: WalletCards },
  { name: "Migration", icon: Route },
  { name: "Terraform", icon: Code2 },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandIcon">
          <Sparkles size={20} />
        </div>
        <div>
          <strong>CloudOps AI</strong>
          <span>Agentic Operations</span>
        </div>
      </div>

      <nav>
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              className={activePage === item.name ? "navItem active" : "navItem"}
              key={item.name}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}