import { useCallback, useEffect, useState } from 'react';
import {
  createProduct,
  describeProductsError,
  fetchProducts,
} from '../services/products';
import type { CreateProductInput, Product } from '../types/product';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts(): Promise<void> {
      setLoading(true);
      setError(null);

      try {
        const catalog = await fetchProducts(controller.signal);
        setProducts(catalog);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            describeProductsError(
              loadError,
              'No se pudo cargar el catálogo. Inténtalo de nuevo.',
            ),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  const addProduct = useCallback(
    async (input: CreateProductInput): Promise<Product> => {
      const created = await createProduct(input);

      setProducts((current) => [...current, created]);

      return created;
    },
    [],
  );

  return { products, loading, error, reload, addProduct };
}
