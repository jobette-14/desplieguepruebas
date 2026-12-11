export type IconName =
  | 'tienda'
  | 'pastel'
  | 'mesa'
  | 'corazon'
  | 'objetivo'
  | 'analisis'
  | 'productos'
  | 'pedido'
  | 'usuario'
  | 'cedula'
  | 'correo'
  | 'telefono'
  | 'paquete'
  | 'calendario'
  | 'cantidad'
  | 'buscar'
  | 'agregar';

export type IconVariant = 'trazo' | 'relleno';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconColor = 'blanco' | 'rosa' | 'rosa-claro' | 'marron' | 'beige';
export type IconStrokeWidth = 'fino' | 'grueso';

export interface IconDefinition {
  readonly paths: readonly string[];
}
