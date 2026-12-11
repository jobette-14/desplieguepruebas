import { Icon } from '../ui/Icon';
import type { SectionId } from '../../types/navigation';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="pie">
      <p className="pie__marca">
        <Icon name="corazon" variant="relleno" size="sm" color="rosa-claro" />
        <span>Rosato Repostería</span>
      </p>
      <a href="#inicio" onClick={() => onNavigate('inicio')}>
        Volver al inicio
      </a>
    </footer>
  );
}
