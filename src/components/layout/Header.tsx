import { Icon } from '../ui/Icon';

export function Header() {
  return (
    <header className="encabezado" id="inicio">
      <h1 className="encabezado__titulo">
        <span className="encabezado__iconos" aria-hidden="true">
          <Icon name="tienda" size="lg" color="blanco" />
          <Icon name="pastel" size="lg" color="rosa-claro" />
          <Icon name="mesa" size="lg" color="beige" />
        </span>
        <span className="encabezado__texto">Rosato Repostería</span>
      </h1>
    </header>
  );
}
