import { MAIN_NAV_ITEMS } from '../../data/navigation';
import type { SectionId } from '../../types/navigation';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  return (
    <nav className="menu" aria-label="Navegación principal">
      <a
        href="#inicio"
        className="menu__logo"
        onClick={() => onNavigate('inicio')}
      >
        Navega Bebe😘
      </a>

      <ul className="menu__lista">
        {MAIN_NAV_ITEMS.map((item) => {
          if (item.kind === 'dropdown') {
            return (
              <li className="menu__item" key={item.label}>
                <details className="menu__desplegable">
                  <summary
                    className={`menu__enlace${
                      activeSection === 'analisis' ? ' menu__enlace--activo' : ''
                    }`}
                  >
                    {item.label}{' '}
                    <span className="menu__flecha" aria-hidden="true">
                      ⌄
                    </span>
                  </summary>

                  <ul className="menu__sublista">
                    {item.children.map((child) => (
                      <li key={child.anchor}>
                        <a
                          href={`#${child.anchor}`}
                          onClick={() => onNavigate('analisis')}
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            );
          }

          const isActive = activeSection === item.section;

          return (
            <li className="menu__item" key={item.section}>
              <a
                className={`menu__enlace${
                  isActive ? ' menu__enlace--activo' : ''
                }`}
                href={`#${item.section}`}
                onClick={() => onNavigate(item.section)}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
