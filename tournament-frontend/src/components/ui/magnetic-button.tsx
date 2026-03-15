import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'glass' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export default function MagneticButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button'
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!buttonRef.current || disabled) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    // Limit the magnetic effect distance
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const maxDistance = 50;
    
    if (distance < maxDistance) {
      const strength = (maxDistance - distance) / maxDistance;
      setMousePosition({
        x: deltaX * strength * 0.3,
        y: deltaY * strength * 0.3
      });
      setIsHovered(true);
    } else {
      setMousePosition({ x: 0, y: 0 });
      setIsHovered(false);
    }
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const variants = {
    primary: 'bg-gradient-to-r from-blue-500 to-green-500 text-white hover:from-blue-600 hover:to-green-600 border-2 border-blue-400/30 shadow-lg hover:shadow-xl shadow-blue-500/25',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 border-2 border-gray-300 shadow-lg hover:shadow-xl shadow-gray-500/25',
    outline: 'border-2 border-blue-500 bg-transparent text-blue-500 hover:bg-blue-500 hover:text-white shadow-lg hover:shadow-xl shadow-blue-500/25',
    glass: 'bg-white/20 backdrop-blur-md border-2 border-white/30 text-white hover:bg-white/30 shadow-lg hover:shadow-xl shadow-white/25',
    dark: 'bg-gray-900 text-white hover:bg-gray-800 border-2 border-gray-700 shadow-lg hover:shadow-xl shadow-gray-900/25',
    light: 'bg-white text-gray-900 hover:bg-gray-50 border-2 border-gray-200 shadow-lg hover:shadow-xl shadow-gray-500/25'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm font-medium',
    md: 'px-6 py-3 text-base font-semibold',
    lg: 'px-8 py-4 text-lg font-bold',
    xl: 'px-10 py-5 text-xl font-bold'
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative rounded-lg transition-all duration-300 cursor-pointer overflow-hidden font-semibold',
        variants[variant],
        sizes[size],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `translate(${mousePosition.x}px, ${mousePosition.y}px) scale(${isHovered ? 1.05 : 1})`
      }}
    >
      {/* Enhanced liquid fill effect */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-blue-400/30 to-green-400/50 rounded-full"
        style={{
          transform: `scale(${isHovered ? 1.2 : 0})`,
          opacity: isHovered ? 1 : 0,
          transition: 'all 0.3s ease',
          transformOrigin: 'center'
        }}
      />
      
      {/* Glow effect */}
      <div
        className="absolute inset-0 bg-blue-500/20 rounded-lg"
        style={{
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }}
      />
      
      {/* Button content with enhanced visibility */}
      <span className="relative z-10 flex items-center justify-center font-semibold">
        {children}
      </span>
    </button>
  );
}