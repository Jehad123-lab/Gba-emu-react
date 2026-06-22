import React from 'react';
import { DPad } from './DPad';
import { ActionButtons } from './ActionButtons';
import { GameBtn } from '../Core/GameBtn';

type GameControlsProps = {
  onInput: (key: string, isDown: boolean) => void;
};

export const GameControls: React.FC<GameControlsProps> = ({ onInput }) => {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: 720,
    marginTop: 24,
    gap: 24,
  };

  const topRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
  };

  const midRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    padding: '0 16px',
  };

  const bottomRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    gap: 16,
    width: '100%',
  };

  return (
    <div style={containerStyle}>
      <div style={topRowStyle}>
        <GameBtn label="L" variant="shoulder" width={100} height={40} onPressStart={() => onInput('L', true)} onPressEnd={() => onInput('L', false)} />
        <GameBtn label="R" variant="shoulder" width={100} height={40} onPressStart={() => onInput('R', true)} onPressEnd={() => onInput('R', false)} />
      </div>

      <div style={midRowStyle}>
        <DPad onInput={onInput} />
        <ActionButtons onInput={onInput} />
      </div>

      <div style={bottomRowStyle}>
        <GameBtn label="SELECT" variant="menu" width={80} height={24} style={{ fontSize: 12, borderRadius: 12 }} onPressStart={() => onInput('SELECT', true)} onPressEnd={() => onInput('SELECT', false)} />
        <GameBtn label="START" variant="menu" width={80} height={24} style={{ fontSize: 12, borderRadius: 12 }} onPressStart={() => onInput('START', true)} onPressEnd={() => onInput('START', false)} />
      </div>
    </div>
  );
};
