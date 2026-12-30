import React from 'react';
import {
  Shirt,
  Snowflake,
  Footprints,
  Utensils,
  BedDouble,
  BookOpen,
  Plug,
  Armchair,
  Package,
} from 'lucide-react';

const ICON_MAP = {
  Shirt,
  Snowflake,
  Footprints,
  Utensils,
  BedDouble,
  BookOpen,
  Plug,
  Armchair,
  Package,
};

export default function CategoryIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Package;
  return <Icon className={className} strokeWidth={1.9} />;
}
