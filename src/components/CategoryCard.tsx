import React from 'react';
import { Bed, HelpCircle, MoreHorizontal } from 'lucide-react';
import TeddyBearIcon from './icons/TeddyBearIcon';
import HarnessIcon from './icons/HarnessIcon';
import CollarIcon from './icons/CollarIcon';
import BowlIcon from './icons/BowlIcon';
import './CategoryCard.css';

interface CategoryCardProps {
  name: string;
  iconName: string;
  onClick?: () => void;
}

const CUSTOM_ICONS = new Map<string, React.FC<{ size?: number; color?: string }>>([
  ['TeddyBear', TeddyBearIcon],
  ['HarnessIcon', HarnessIcon],
  ['CollarIcon', CollarIcon],
  ['BowlIcon', BowlIcon],
]);

const LUCIDE_ICONS = new Map<string, React.ElementType>([
  ['Bed', Bed],
  ['MoreHorizontal', MoreHorizontal],
]);

const CategoryCard: React.FC<CategoryCardProps> = ({ name, iconName, onClick }) => {
  const CustomIcon = CUSTOM_ICONS.get(iconName);
  const LucideIcon = LUCIDE_ICONS.get(iconName) ?? HelpCircle;

  const getColorData = () => {
    switch (name.toLowerCase()) {
      case 'arneses': return 'var(--color-green-rgb)';
      case 'collares': return 'var(--color-pink-rgb)';
      case 'camas': return 'var(--color-light-blue-rgb)';
      case 'platos': return 'var(--color-purple-rgb)';
      case 'juguetes': return 'var(--color-brown-rgb)';
      default: return 'var(--color-pink-rgb)';
    }
  };

  const rgbVar = getColorData();

  return (
    <div 
      className={`category-card ${onClick ? 'category-card--clickable' : ''}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : {}}
    >
      <div 
        className="category-card__icon-container"
        style={{ 
          color: `rgb(${rgbVar})`, 
          backgroundColor: `rgba(${rgbVar}, 0.18)` 
        }}
      >
        {CustomIcon
          ? <CustomIcon size={32} color={`rgb(${rgbVar})`} />
          : <LucideIcon size={32} />
        }
      </div>
      <span className="category-card__name">{name}</span>
    </div>
  );
};

export default CategoryCard;
