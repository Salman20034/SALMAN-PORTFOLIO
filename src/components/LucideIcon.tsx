import React from 'react';
import * as Icons from 'lucide-react';

interface LucideIconProps {
  name: string;
  className?: string;
}

export const LucideIcon: React.FC<LucideIconProps> = ({ name, className = 'w-5 h-5' }) => {
  // Safe lookup: Default to Sparkles/HelpCircle/FileText if icon name is invalid or missing
  const IconComponent = (Icons as any)[name] || (Icons as any).Sparkles || (Icons as any).FileText || (() => null);
  return <IconComponent className={className} />;
};

export default LucideIcon;
