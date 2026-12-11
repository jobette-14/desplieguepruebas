import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useProducts } from '../../hooks/useProducts';
import type { CreateProductInput, Product } from '../../types/product';
import { Icon } from '../ui/Icon';
import { SectionTitle } from '../ui/SectionTitle';
import { ProductForm } from './ProductForm';

interface ProductGroupView {
  readonly category: string;
  readonly products: readonly Product[];
}

function matchesQuery(product: Product, query: string): boolean {
  return [
    product.category,
    product.name,
    product.description,
    product.customization,
  ].some((value) => value.toLowerCase().includes(query));
}

function groupProducts(products: readonly Product[]): ProductGroupView[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const group = groups.get(product.category);

    if (group) {
      group.push(product);
    } else {
      groups.set(product.category, [product]);
    }
  }

  return Array.from(groups, ([category, groupProducts]) => ({
    category,
    products: groupProducts,
  }));
}

export function ProductsSection() {
  const { products, loading, error, reload, addProduct } = useProducts();
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const filteredProducts = useMemo(
    () =>
      normalizedQuery
        ? products.filter((product) => matchesQuery(product, normalizedQuery))
        : products,
    [products, normalizedQuery],
  );
  const groups = useMemo(
    () => groupProducts(filteredProducts),
    [filteredProducts],
  );

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setQuery(event.target.value);
  }

  async function handleCreate(input: CreateProductInput): Promise<void> {
    await addProduct(input);
    setQuery('');
  }

  return (
    <section className="seccion" id="productos">
      <SectionTitle icon="productos">Nuestros productos</SectionTitle>

      <p className="seccion__texto">
        Consulta el catálogo disponible y registra nuevos productos para
        ampliarlo.
      </p>

      {loading ? (
        <p className="catalogo__estado" role="status">
          Cargando el catálogo desde el servidor…
        </p>
      ) : null}

      {!loading && error ? (
        <div className="catalogo__estado catalogo__estado--error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="catalogo__reintentar"
            onClick={reload}
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {!loading && !error ? (
        <>
          <div className="catalogo__herramientas">
            <div className="buscador">
              <label className="buscador__etiqueta" htmlFor="buscador-productos">
                Buscar en el catálogo
              </label>

              <div className="buscador__campo">
                <Icon
                  name="buscar"
                  size="sm"
                  strokeWidth="fino"
                  className="buscador__icono"
                />

                <input
                  type="search"
                  id="buscador-productos"
                  value={query}
                  onChange={handleSearchChange}
                  placeholder="Nombre, categoría o descripción"
                  aria-describedby="catalogo-resumen"
                />

                {query ? (
                  <button
                    type="button"
                    className="buscador__limpiar"
                    onClick={() => setQuery('')}
                  >
                    Limpiar
                  </button>
                ) : null}
              </div>
            </div>

            <p className="catalogo__resumen" id="catalogo-resumen" role="status">
              {normalizedQuery
                ? `Mostrando ${filteredProducts.length} de ${products.length} productos.`
                : `${products.length} productos en el catálogo.`}
            </p>
          </div>

          <div className="tabla-contenedor">
            <table className="tabla">
              <caption className="tabla__titulo">
                Catálogo de Rosato Repostería
              </caption>

              <thead>
                <tr>
                  <th scope="col">Categoría</th>
                  <th scope="col">Producto</th>
                  <th scope="col">Descripción</th>
                  <th scope="col">Personalización</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td className="tabla__vacio" colSpan={4}>
                      No hay productos que coincidan con tu búsqueda.
                    </td>
                  </tr>
                ) : (
                  <>
                    <tr>
                      <th colSpan={4}>Productos de repostería</th>
                    </tr>

                    {groups.map((group) =>
                      group.products.map((product, index) => (
                        <tr key={product.id}>
                          {index === 0 ? (
                            <th
                              scope={
                                group.products.length > 1 ? 'rowgroup' : 'row'
                              }
                              rowSpan={group.products.length}
                            >
                              {group.category}
                            </th>
                          ) : null}
                          <td>{product.name}</td>
                          <td>{product.description}</td>
                          <td>{product.customization}</td>
                        </tr>
                      )),
                    )}
                  </>
                )}
              </tbody>

              <tfoot>
                <tr>
                  <th colSpan={3}>
                    Total de productos registrados en el catálogo
                  </th>
                  <td>{products.length}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <ProductForm onCreate={handleCreate} />
        </>
      ) : null}
    </section>
  );
}
