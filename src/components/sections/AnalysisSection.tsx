import { ANALYSIS_GROUPS } from '../../data/analysis';
import { SectionTitle } from '../ui/SectionTitle';

export function AnalysisSection() {
  return (
    <section className="seccion" id="analisis">
      <SectionTitle icon="analisis">Análisis del negocio</SectionTitle>

      {ANALYSIS_GROUPS.map((group) => (
        <div className="grupo" id={group.id} key={group.id}>
          <h3 className="grupo__titulo">{group.title}</h3>

          <ul className="grupo__lista">
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
