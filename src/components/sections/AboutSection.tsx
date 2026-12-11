import { SectionTitle } from '../ui/SectionTitle';

export function AboutSection() {
  return (
    <section className="seccion" id="presentacion">
      <SectionTitle icon="corazon">¿Quiénes somos?</SectionTitle>

      <p className="seccion__texto">
        Rosato Repostería es un negocio dedicado a la elaboración de bizcochos y
        postres artesanales, ofreciendo productos de calidad y un buen servicio a
        sus clientes.
      </p>
    </section>
  );
}
