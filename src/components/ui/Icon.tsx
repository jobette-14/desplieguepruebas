import { ICONS } from '../../assets/icons';
import type {
  IconColor,
  IconName,
  IconSize,
  IconStrokeWidth,
  IconVariant,
} from '../../types/icon';

const SIZE_CLASSES: Record<IconSize, string> = {
  xs: 'icono--xs',
  sm: 'icono--sm',
  md: 'icono--md',
  lg: 'icono--lg',
  xl: 'icono--xl',
};

const COLOR_CLASSES: Record<IconColor, string> = {
  blanco: 'icono--blanco',
  rosa: 'icono--rosa',
  'rosa-claro': 'icono--rosa-claro',
  marron: 'icono--marron',
  beige: 'icono--beige',
};

const STROKE_WIDTH_CLASSES: Record<IconStrokeWidth, string> = {
  fino: 'icono--fino',
  grueso: 'icono--grueso',
};

interface IconProps {
  name: IconName;
  variant?: IconVariant;
  size?: IconSize;
  color?: IconColor;
  strokeWidth?: IconStrokeWidth;
  className?: string;
  title?: string;
}

export function Icon({
  name,
  variant = 'trazo',
  size = 'md',
  color = 'marron',
  strokeWidth,
  className,
  title,
}: IconProps) {
  const classes = [
    'icono',
    `icono--${variant}`,
    SIZE_CLASSES[size],
    COLOR_CLASSES[color],
    strokeWidth ? STROKE_WIDTH_CLASSES[strokeWidth] : undefined,
    className,
  ]
    .filter((value): value is string => typeof value === 'string')
    .join(' ');

  const definition = ICONS[name];
  const isDecorative = title === undefined;

  return (
    <svg
      className={classes}
      viewBox="0 0 24 24"
      role={isDecorative ? undefined : 'img'}
      aria-hidden={isDecorative ? true : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {definition.paths.map((path, index) => (
        <path key={`${name}-${index}`} d={path} />
      ))}
    </svg>
  );
}
