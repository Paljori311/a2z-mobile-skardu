import React from 'react';

interface LogoProps {
  variant?: 'light' | 'dark' | 'red';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'horizontal' | 'stacked';
  showSubtitle?: boolean;
  className?: string;
  useFullGraphic?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'light',
  size = 'md',
  layout = 'horizontal',
  showSubtitle = true,
  className = '',
  useFullGraphic = false
}) => {
  const isLight = variant === 'light'; // Light text (for dark backgrounds)
  const isRed = variant === 'red';

  // Sizing definitions
  const emblemHeights = {
    sm: 'h-7 w-auto',
    md: 'h-9 w-auto',
    lg: 'h-12 w-auto',
    xl: 'h-16 w-auto'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const isStacked = layout === 'stacked';

  // If stacked full graphic requested
  if (useFullGraphic) {
    return (
      <div className={`inline-flex flex-col items-center select-none group ${className}`}>
        <img
          src={isLight ? '/assets/aistudio/a2z_full_logo_darkmode.png' : '/assets/aistudio/a2z_full_logo_stacked.png'}
          alt="A2Z Mobile Logo"
          className={`${emblemHeights[size]} object-contain drop-shadow-sm`}
        />
        {showSubtitle && (
          <span
            className={`text-[9.5px] font-bold tracking-widest uppercase mt-1 ${
              isRed ? 'text-rose-200' : isLight ? 'text-slate-400' : 'text-[#58595B]'
            }`}
          >
            Importer & Wholesaler
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex ${
        isStacked ? 'flex-col items-center text-center' : 'items-center gap-2.5'
      } shrink-0 select-none group ${className}`}
    >
      {/* 
        Exact Official Emblem from Style Guide Image (WhatsApp_Image_2026-10-29_at_11.24.18_PM_c5d72198.jpeg):
        Color Palette: #DF492C (Red) & #58595B (Dark Charcoal)
      */}
      <div className="relative shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <img
          src={isRed ? '/assets/aistudio/a2z_official_emblem_white.png' : '/assets/aistudio/a2z_official_emblem.png'}
          alt="A2Z Mobile Official Emblem"
          className={`${emblemHeights[size]} object-contain filter drop-shadow-sm`}
        />
      </div>

      {/* Typography: A2Z in #58595B (or White on dark background) + Mobile in #DF492C */}
      <div className={`flex flex-col leading-none ${isStacked ? 'mt-2 items-center' : ''}`}>
        <div className={`font-extrabold tracking-tight ${textSizes[size]} whitespace-nowrap flex items-baseline font-sans`}>
          <span
            style={{
              color: isRed ? '#FFFFFF' : isLight ? '#FFFFFF' : '#58595B',
              letterSpacing: '-0.02em',
              fontWeight: 800
            }}
          >
            A2Z
          </span>
          <span
            style={{
              color: isRed ? '#FFFFFF' : '#DF492C',
              letterSpacing: '-0.01em',
              fontWeight: 500
            }}
            className="ml-0.5"
          >
            Mobile
          </span>
        </div>

        {showSubtitle && (
          <span
            className={`text-[9px] font-bold tracking-widest uppercase mt-1 ${
              isRed ? 'text-rose-200' : isLight ? 'text-slate-400' : 'text-[#58595B]'
            }`}
          >
            Importer & Wholesaler
          </span>
        )}
      </div>
    </div>
  );
};
