import { SectionTitle } from '../ui/SectionTitle';

export function ObjectiveSection() {
  return (
    <section className="seccion" id="objetivo">
      <SectionTitle icon="objetivo">Objetivo</SectionTitle>

      <p className="seccion__texto">
        Implementar una plataforma digital que permita mejorar la organización de
        los pedidos, el inventario y la producción, facilitando el trabajo y la
        atención al cliente.
      </p>
    </section>
  );
}
