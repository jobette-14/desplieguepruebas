import { SIDEBAR_NAV_ITEMS } from '../../data/navigation';
import type { SectionId } from '../../types/navigation';

interface SidebarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

export function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  return (
    <aside className="lateral" aria-label="Navegación lateral">
      <h2 className="lateral__titulo">Navegación</h2>

      <ul className="lateral__lista">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.section;

          return (
            <li key={item.section}>
              <a
                href={`#${item.section}`}
                onClick={() => onNavigate(item.section)}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
