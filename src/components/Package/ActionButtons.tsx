import React from 'react';
import { GameBtn } from '../Core/GameBtn';

type ActionButtonsProps = {
  onInput: (key: string, isDown: boolean) => void;
};

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onInput }) => {
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: 160,
    height: 160,
  };

  return (
    <div style={containerStyle}>
      <div style={{ position: 'absolute', right: 0, top: 20 }}>
        <GameBtn label="A" variant="action" onPressStart={() => onInput('A', true)} onPressEnd={() => onInput('A', false)} />
      </div>
      <div style={{ position: 'absolute', right: 70, bottom: 0 }}>
        <GameBtn label="B" variant="action" onPressStart={() => onInput('B', true)} onPressEnd={() => onInput('B', false)} />
      </div>
    </div>
  );
};
