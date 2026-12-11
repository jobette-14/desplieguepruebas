import type { CreateProductInput, Product } from '../types/product';

const DEFAULT_API_URL = 'http://localhost:3000';
const API_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(
  /\/+$/,
  '',
);

export class ProductsApiError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'ProductsApiError';
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.category === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.customization === 'string'
  );
}

async function readApiError(response: Response): Promise<string> {
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (isRecord(body)) {
    const { message } = body;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    if (Array.isArray(message)) {
      const messages = message.filter(
        (item): item is string => typeof item === 'string',
      );

      if (messages.length > 0) {
        return messages.join(' ');
      }
    }
  }

  return `La solicitud no se pudo completar (código ${response.status}).`;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ProductsApiError(
      'El servidor devolvió una respuesta que no es JSON.',
      response.status,
    );
  }
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new ProductsApiError(await readApiError(response), response.status);
  }

  const data = await readJson(response);

  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new ProductsApiError(
      'El catálogo recibido tiene un formato inesperado.',
      response.status,
    );
  }

  return data;
}

export async function createProduct(
  input: CreateProductInput,
): Promise<Product> {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ProductsApiError(await readApiError(response), response.status);
  }

  const data = await readJson(response);

  if (!isProduct(data)) {
    throw new ProductsApiError(
      'El producto recibido tiene un formato inesperado.',
      response.status,
    );
  }

  return data;
}

export function describeProductsError(
  error: unknown,
  fallback = 'No se pudo completar la operación. Inténtalo de nuevo.',
): string {
  if (error instanceof ProductsApiError) {
    return error.message;
  }

  if (error instanceof TypeError) {
    return `No se pudo conectar con el servidor en ${API_URL}. Comprueba que NestJS esté en ejecución.`;
  }

  return fallback;
}
