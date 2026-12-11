import { useState } from 'react';
import { SectionTitle } from '../ui/SectionTitle';

const MIN_COUNT = 0;

export function CounterSection() {
  const [count, setCount] = useState(MIN_COUNT);

  function increment(): void {
    setCount((current) => current + 1);
  }

  function decrement(): void {
    setCount((current) => (current > MIN_COUNT ? current - 1 : MIN_COUNT));
  }

  function reset(): void {
    setCount(MIN_COUNT);
  }

  const unit = count === 1 ? 'porción' : 'porciones';

  return (
    <section className="seccion" id="contador">
      <SectionTitle icon="cantidad">Contador de porciones</SectionTitle>

      <p className="seccion__texto">
        Ajusta la cantidad de porciones para tu próxima celebración.
      </p>

      <div className="contador">
        <div className="contador__cabecera">
          <span className="contador__etiqueta" id="contador-etiqueta">
            Cantidad seleccionada
          </span>

          <output
            className="contador__resultado"
            aria-live="polite"
            aria-atomic="true"
            aria-labelledby="contador-etiqueta"
            aria-describedby="contador-ayuda"
          >
            <span className="contador__valor">{count}</span>
            <span className="contador__unidad">{unit}</span>
          </output>
        </div>

        <div className="contador__acciones">
          <button
            type="button"
            className="contador__boton"
            onClick={decrement}
            disabled={count === MIN_COUNT}
            aria-label="Disminuir una porción"
          >
            <span aria-hidden="true">−</span>
          </button>

          <button
            type="button"
            className="contador__boton"
            onClick={increment}
            aria-label="Aumentar una porción"
          >
            <span aria-hidden="true">+</span>
          </button>

          <button
            type="button"
            className="contador__boton contador__boton--reiniciar"
            onClick={reset}
            disabled={count === MIN_COUNT}
          >
            Reiniciar
          </button>
        </div>

        <p className="contador__ayuda" id="contador-ayuda">
          Usa los botones para modificar la cantidad. El mínimo es 0.
        </p>
      </div>
    </section>
  );
}
