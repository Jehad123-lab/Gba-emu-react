import React from 'react';
import { GameBtn } from '../Core/GameBtn';
import { Tokens } from '../../theme/Tokens';

type DPadProps = {
  onInput: (key: string, isDown: boolean) => void;
};

export const DPad: React.FC<DPadProps> = ({ onInput }) => {
  const containerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 56px)',
    gridTemplateRows: 'repeat(3, 56px)',
    gap: 4,
    transform: 'rotate(-5deg)',
  };

  const btnStyle = { width: '100%', height: '100%', borderRadius: Tokens.Radius.Small };

  return (
    <div style={containerStyle}>
      <div />
      <GameBtn variant="dpad" style={btnStyle} onPressStart={() => onInput('UP', true)} onPressEnd={() => onInput('UP', false)} />
      <div />
      
      <GameBtn variant="dpad" style={btnStyle} onPressStart={() => onInput('LEFT', true)} onPressEnd={() => onInput('LEFT', false)} />
      <div style={{ backgroundColor: Tokens.Color.Base.Surface[2], borderRadius: Tokens.Radius.Small }} />
      <GameBtn variant="dpad" style={btnStyle} onPressStart={() => onInput('RIGHT', true)} onPressEnd={() => onInput('RIGHT', false)} />
      
      <div />
      <GameBtn variant="dpad" style={btnStyle} onPressStart={() => onInput('DOWN', true)} onPressEnd={() => onInput('DOWN', false)} />
      <div />
    </div>
  );
};
