import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from '../../types/icon';

interface SectionTitleProps {
  icon: IconName;
  children: ReactNode;
}

export function SectionTitle({ icon, children }: SectionTitleProps) {
  return (
    <h2 className="seccion__titulo">
      <Icon name={icon} size="md" color="rosa" />
      <span>{children}</span>
    </h2>
  );
}
