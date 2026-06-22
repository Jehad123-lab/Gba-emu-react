import React from 'react';
import { motion } from 'framer-motion';
import { Tokens } from '../../theme/Tokens';

type GameBtnProps = {
  label?: string | React.ReactNode;
  icon?: React.ReactNode;
  onPressStart: () => void;
  onPressEnd: () => void;
  variant?: 'dpad' | 'action' | 'shoulder' | 'menu';
  width?: number | string;
  height?: number | string;
  style?: React.CSSProperties;
};

export const GameBtn: React.FC<GameBtnProps> = ({ label, icon, onPressStart, onPressEnd, variant = 'action', width = 64, height = 64, style }) => {
  const baseStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Tokens.Color.Base.Surface[3],
    color: Tokens.Color.Base.Content[1],
    border: `2px solid ${Tokens.Color.Base.Surface[2]}`,
    borderRadius: variant === 'action' ? Tokens.Radius.Circle : Tokens.Radius.Medium,
    width,
    height,
    fontFamily: Tokens.Type.Expressive.fontFamily,
    fontSize: 24,
    userSelect: 'none',
    touchAction: 'none',
    cursor: 'pointer',
    ...style,
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.target.setPointerCapture(e.pointerId);
    onPressStart();
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.target.releasePointerCapture(e.pointerId);
    onPressEnd();
  };

  return (
    <motion.div
      style={baseStyle}
      whileTap={{ scale: 0.9, backgroundColor: Tokens.Color.Accent.Surface[1], color: Tokens.Color.Accent.Content[1] }}    
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {icon || label}
    </motion.div>
  );
};
