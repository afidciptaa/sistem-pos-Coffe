import React from 'react';
import { LayoutGrid, Coffee, Flame, CupSoda, Croissant } from 'lucide-react';

export default function CategoryIcon({ category, className = 'w-5 h-5' }) {
  if (category === 'Coffee') return <Coffee className={className} />;
  if (category === 'Manual Brew') return <Flame className={className} />;
  if (category === 'Non-Coffee') return <CupSoda className={className} />;
  if (category === 'Pastry & Snack') return <Croissant className={className} />;
  return <LayoutGrid className={className} />;
}
