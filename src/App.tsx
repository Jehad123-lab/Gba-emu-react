import React, { useContext, useRef, useState, DragEvent, useEffect } from 'react';
import { unzipSync } from 'fflate';
import { GbaProvider, GbaContext } from './gbajs';
import ReactGbaJs from './react/index';
import { LucideGamepad2, UploadCloud, Pause, Play, Volume2, Monitor, Save, Download, Upload, Keyboard, RotateCcw, Sliders, Info, Server } from 'lucide-react';
import { GameControls } from './components/Package/GameControls';
import { Tokens } from './theme/Tokens';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_KEY_MAP = {
  LEFT: { code: 37, display: 'ArrowLeft' },
  UP: { code: 38, display: 'ArrowUp' },
  RIGHT: { code: 39, display: 'ArrowRight' },
  DOWN: { code: 40, display: 'ArrowDown' },
  START: { code: 13, display: 'Enter' },
  SELECT: { code: 220, display: '\\' },
  A: { code: 90, display: 'Z' },
  B: { code: 88, display: 'X' },
  L: { code: 65, display: 'A' },
  R: { code: 83, display: 'S' },
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: Tokens.Color.Base.Surface[1],
    fontFamily: Tokens.Type.Readable.fontFamily,
    padding: Tokens.Space.M,
    color: Tokens.Color.Base.Content[1],
    display: 'flex',
    justifyContent: 'center',
    boxSizing: 'border-box' as const,
  },
  wrapper: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    maxWidth: 896,
    width: '100%',
    margin: '0 auto',
    gap: Tokens.Space.M,
  },
  header: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Tokens.Color.Base.Surface[2],
    borderRadius: Tokens.Radius.Medium,
    padding: Tokens.Space.M,
    boxSizing: 'border-box' as const,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: Tokens.Space.S,
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: Tokens.Color.Base.Surface[3],
    borderRadius: Tokens.Radius.Small,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: Tokens.Type.Expressive.fontFamily,
    letterSpacing: 1,
    margin: 0,
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap' as const,
    gap: Tokens.Space.M,
  },
  buttonSecondary: {
    padding: Tokens.Space.S,
    borderRadius: Tokens.Radius.Small,
    backgroundColor: Tokens.Color.Base.Surface[3],
    color: Tokens.Color.Base.Content[1],
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  volumeControl: {
    display: 'flex',
    alignItems: 'center',
    gap: Tokens.Space.S,
    backgroundColor: Tokens.Color.Base.Surface[3],
    padding: Tokens.Space.S,
    borderRadius: Tokens.Radius.Small,
  },
  buttonPrimary: {
    padding: `${Tokens.Space.S}px ${Tokens.Space.M}px`,
    backgroundColor: Tokens.Color.Accent.Surface[1],
    color: Tokens.Color.Accent.Content[1],
    fontFamily: Tokens.Type.Expressive.fontFamily,
    fontSize: 18,
    border: 'none',
    borderRadius: Tokens.Radius.Small,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: Tokens.Space.S,
  },
  displayContainer: (isHovering: boolean) => ({
    position: 'relative' as const,
    width: '100%',
    aspectRatio: '3 / 2',
    maxWidth: 720,
    backgroundColor: '#000',
    borderRadius: Tokens.Radius.Medium,
    overflow: 'hidden',
    border: `4px solid ${isHovering ? Tokens.Color.Accent.Surface[1] : Tokens.Color.Base.Surface[3]}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'border-color 0.2s',
  }),
  displayInner: (hidden: boolean) => ({
    width: '100%',
    height: '100%',
    display: hidden ? 'none' : 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative' as const,
  }),
  dropOverlay: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Tokens.Space.M,
    padding: Tokens.Space.XL,
    textAlign: 'center' as const,
    backgroundColor: Tokens.Color.Base.Surface[2],
    width: '100%',
    height: '100%',
    position: 'absolute' as const,
    top: 0,
    left: 0,
    boxSizing: 'border-box' as const,
  },
};

const EmulatorScreen = () => {
  const { play, gba } = useContext(GbaContext);
  const [isRomLoaded, setIsRomLoaded] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [volume, setVolume] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Dashboard Navigation tabs state
  const [activeTab, setActiveTab] = useState<'play' | 'saves' | 'keymapper'>('play');
  
  // Responsive mobile states
  const [isMobile, setIsMobile] = useState(false);
  const [showOnScreenControls, setShowOnScreenControls] = useState(true);

  // Keyboard customization state
  const [keyMap, setKeyMap] = useState<Record<string, { code: number, display: string }>>(() => {
    const stored = localStorage.getItem('com.endrift.gbajs.keymap_v2');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return DEFAULT_KEY_MAP;
  });

  const [activeMappingKey, setActiveMappingKey] = useState<string | null>(null);

  // Save states slots data
  const [slotMeta, setSlotMeta] = useState<Record<number, { timestamp: number, romTitle: string } | null>>({
    1: null,
    2: null,
    3: null
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const loadSlotMeta = () => {
    if (!gba || !gba.rom) return;
    const cartCode = gba.mmu?.cart?.code || 'unknown';
    const meta: Record<number, any> = {};
    [1, 2, 3].forEach(slotId => {
      const key = `com.endrift.gbajs.slot.${cartCode}.${slotId}.meta`;
      const data = localStorage.getItem(key);
      if (data) {
        meta[slotId] = JSON.parse(data);
      } else {
        meta[slotId] = null;
      }
    });
    setSlotMeta(meta);
  };

  // Detect layout scale & viewport sizes
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setShowOnScreenControls(true);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Sync state key codes to the emulator keypad module
  useEffect(() => {
    if (gba && gba.keypad) {
      gba.keypad.KEYCODE_LEFT = keyMap.LEFT.code;
      gba.keypad.KEYCODE_UP = keyMap.UP.code;
      gba.keypad.KEYCODE_RIGHT = keyMap.RIGHT.code;
      gba.keypad.KEYCODE_DOWN = keyMap.DOWN.code;
      gba.keypad.KEYCODE_START = keyMap.START.code;
      gba.keypad.KEYCODE_SELECT = keyMap.SELECT.code;
      gba.keypad.KEYCODE_A = keyMap.A.code;
      gba.keypad.KEYCODE_B = keyMap.B.code;
      gba.keypad.KEYCODE_L = keyMap.L.code;
      gba.keypad.KEYCODE_R = keyMap.R.code;
    }
  }, [gba, keyMap]);

  useEffect(() => {
    localStorage.setItem('com.endrift.gbajs.keymap_v2', JSON.stringify(keyMap));
  }, [keyMap]);

  // Global Keydown event listener for Keyboard Remapping captures
  useEffect(() => {
    if (!activeMappingKey) return;

    const handleGlobalKeydown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setActiveMappingKey(null);
        showToast("MAP REJECTED");
        return;
      }

      const keyDisplay = e.key === ' ' ? 'Space' : e.key;
      const keyCode = e.keyCode;

      setKeyMap((prev: any) => ({
        ...prev,
        [activeMappingKey]: {
          code: keyCode,
          display: keyDisplay,
        }
      }));

      showToast(`MAPPED ${activeMappingKey} TO ${keyDisplay.toUpperCase()}`);
      setActiveMappingKey(null);
    };

    window.addEventListener('keydown', handleGlobalKeydown, true);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeydown, true);
    };
  }, [activeMappingKey]);

  // Load slot meta when rom is successfully loaded
  useEffect(() => {
    if (isRomLoaded && gba) {
      loadSlotMeta();
      // Auto-retrieve battery save
      const retrieved = gba.retrieveSavedata();
      if (retrieved) {
        showToast("AUTO-LOADED CARTRIDGE BATTERY!");
      }
    }
  }, [isRomLoaded, gba]);

  // Periodic battery save backing to localStorage
  useEffect(() => {
    if (!isRomLoaded || !gba) return;
    const interval = setInterval(() => {
      try {
        gba.storeSavedata();
      } catch (e) {
        console.warn("Save sync failed", e);
      }
    }, 10000); // sync save data to local storage every 10 seconds
    return () => clearInterval(interval);
  }, [isRomLoaded, gba]);

  const loadRom = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      let uint8Array = new Uint8Array(arrayBuffer);
      
      if (file.name.toLowerCase().endsWith('.zip')) {
        const unzipped = unzipSync(uint8Array);
        const gbaKeys = Object.keys(unzipped).filter(k => k.toLowerCase().endsWith('.gba'));
        if (gbaKeys.length > 0) {
          uint8Array = unzipped[gbaKeys[0]];
        } else {
          alert("No .gba file found inside the zip");
          return;
        }
      }
      
      play({ newRomBuffer: uint8Array });
      setIsRomLoaded(true);
      setIsPaused(false);
      setActiveTab('play');
    } catch (e) {
      console.error(e);
      alert("Failed to load ROM. Please ensure it is a valid GBA file.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadRom(file);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsHovering(true);
  };

  const handleDragLeave = () => {
    setIsHovering(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.endsWith('.gba') || file.name.endsWith('.zip'))) {
      loadRom(file);
    }
  };

  const handleMobileInput = (key: string, isDown: boolean) => {
    if (!gba || !gba.keypad) return;
    const toggle = (gba.keypad as any)[key];
    if (toggle !== undefined) {
      if (isDown) {
        (gba.keypad as any).currentDown &= ~(1 << toggle);
      } else {
        (gba.keypad as any).currentDown |= (1 << toggle);
      }
    }
  };

  // Battery save (.sav) commands
  const exportBatterySave = () => {
    if (!gba) return;
    try {
      gba.storeSavedata(); // ensure currently loaded state is fully commited
      const sram = gba.mmu?.save;
      if (sram) {
        const blob = new Blob([sram.buffer], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const romName = gba.rom?.title ? gba.rom.title.replace(/\0/g, '').trim() : 'gba_save';
        a.download = `${romName}.sav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("SRAM .sav save exported!");
      } else {
        alert("No save data has been created yet by the game.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to export .sav data");
    }
  };

  const importBatterySave = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !gba) return;
    try {
      gba.loadSavedataFromFile(file);
      showToast("Cartridge save (.sav) imported! Rebooting game to load...");
      setTimeout(() => {
        gba.storeSavedata();
        play({}); // Reboot game so cartridge save is read at GBA bootup!
        setIsPaused(false);
      }, 800);
    } catch (error) {
      console.error(error);
      alert("Invalid battery save file.");
    }
  };

  // Instant Snapshot Slots commands
  const saveSlot = (slotId: number) => {
    if (!gba || !gba.rom) return;
    try {
      const state = gba.freeze();
      const serialized = JSON.stringify(state);
      const cartCode = gba.mmu?.cart?.code || 'unknown';
      const key = `com.endrift.gbajs.slot.${cartCode}.${slotId}`;
      
      localStorage.setItem(key, serialized);
      localStorage.setItem(`${key}.meta`, JSON.stringify({
        timestamp: Date.now(),
        romTitle: gba.rom.title ? gba.rom.title.replace(/\0/g, '').trim() : 'Unknown GBA Game'
      }));
      
      showToast(`Snapshot Slot ${slotId} saved!`);
      loadSlotMeta();
    } catch (error) {
      console.error(error);
      alert("Failed to save snapshot. Storage might be full.");
    }
  };

  const loadSlot = (slotId: number) => {
    if (!gba || !gba.rom) return;
    try {
      const cartCode = gba.mmu?.cart?.code || 'unknown';
      const key = `com.endrift.gbajs.slot.${cartCode}.${slotId}`;
      const data = localStorage.getItem(key);
      if (data) {
        const state = JSON.parse(data);
        gba.defrost(state);
        
        // Auto-unpause to resume the emulator frame loop cleanly and update the frozen screen
        if ((gba as any).paused) {
          gba.runStable();
        }
        setIsPaused(false);
        
        showToast(`Checkpoint ${slotId} restored!`);
      } else {
        alert("This slot is empty.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to defrost state.");
    }
  };

  const exportAllStates = () => {
    if (!gba) return;
    try {
      const state = gba.freeze();
      const serialized = JSON.stringify(state);
      const blob = new Blob([serialized], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const romName = gba.rom?.title ? gba.rom.title.replace(/\0/g, '').trim() : 'GBA_game';
      a.download = `${romName}_instant_snapshot.state`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Save State exported!");
    } catch (error) {
      console.error(error);
      alert("Export failed.");
    }
  };

  const importStateFromFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !gba) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (typeof event.target?.result === 'string') {
          const state = JSON.parse(event.target.result);
          gba.defrost(state);
          
          // Auto-unpause to resume the emulator frame loop cleanly and update the frozen screen
          if ((gba as any).paused) {
            gba.runStable();
          }
          setIsPaused(false);
          
          showToast("Snapshot loaded from file!");
        }
      } catch (err) {
        console.error(err);
        alert("Invalid state snapshot backup file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={{
        ...styles.header,
        flexDirection: isMobile ? 'column' : 'row',
        gap: isMobile ? 12 : Tokens.Space.M,
        padding: isMobile ? '12px' : Tokens.Space.M,
        alignItems: isMobile ? 'stretch' : 'center',
      }}>
        <div style={{
          ...styles.headerLeft,
          width: isMobile ? '100%' : 'auto',
          justifyContent: isMobile ? 'space-between' : 'flex-start',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              ...styles.iconBox,
              width: isMobile ? 36 : 48,
              height: isMobile ? 36 : 48,
            }}>
              <LucideGamepad2 color={Tokens.Color.Base.Content[1]} size={isMobile ? 18 : 24} />
            </div>
            <div>
              <h1 style={{
                ...styles.title,
                fontSize: isMobile ? 18 : 22,
                whiteSpace: 'nowrap',
              }}>GBA EMULATOR</h1>
            </div>
          </div>

          {/* On Mobile: Play/Pause button sits neatly on the far right of row 1 */}
          {isMobile && isRomLoaded && (
            <button 
              onClick={() => {
                if (gba) {
                  if ((gba as any).paused) {
                    gba.runStable();
                    setIsPaused(false);
                  } else {
                    gba.pause();
                    setIsPaused(true);
                  }
                }
              }}
              style={{
                ...styles.buttonSecondary,
                padding: '8px 12px',
              }}
              title={isPaused ? "Resume emulator" : "Pause emulator"}
            >
              {isPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
        
        {isRomLoaded && (
          <div style={{
            ...styles.controls,
            width: isMobile ? '100%' : 'auto',
            justifyContent: isMobile ? 'space-between' : 'flex-end',
            gap: isMobile ? 10 : Tokens.Space.M,
          }}>
            {/* Desktop Play/Pause (only shown when NOT mobile) */}
            {!isMobile && (
              <button 
                onClick={() => {
                  if (gba) {
                    if ((gba as any).paused) {
                      gba.runStable();
                      setIsPaused(false);
                    } else {
                      gba.pause();
                      setIsPaused(true);
                    }
                  }
                }}
                style={styles.buttonSecondary}
                title={isPaused ? "Resume emulator" : "Pause emulator"}
              >
                {isPaused ? <Play size={20} /> : <Pause size={20} />}
              </button>
            )}

            <div style={{
              ...styles.volumeControl,
              flex: isMobile ? 1 : 'unset',
              gap: 8,
              padding: isMobile ? '6px 10px' : Tokens.Space.S,
              justifyContent: 'center',
            }}>
              <Volume2 size={14} style={{ color: Tokens.Color.Base.Content[2] }} />
              <input 
                type="range" 
                min="0" max="1" step="0.1" 
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                style={{
                  width: isMobile ? '100%' : '80px',
                  maxWidth: isMobile ? '120px' : 'none',
                  accentColor: Tokens.Color.Accent.Surface[1],
                  cursor: 'pointer'
                }}
              />
            </div>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              style={{
                ...styles.buttonPrimary,
                fontSize: isMobile ? 12 : 14,
                padding: isMobile ? '8px 14px' : `${Tokens.Space.S}px ${Tokens.Space.M}px`,
              }}
            >
              LOAD ROM
            </button>
          </div>
        )}
      </div>

      {/* Segmented Control Dashboard Tabs - Only show when ROM is loaded to clean workspace */}
      {isRomLoaded && (
        <div style={{
          display: 'flex',
          backgroundColor: Tokens.Color.Base.Surface[2],
          borderRadius: Tokens.Radius.Small,
          padding: 4,
          width: '100%',
          maxWidth: 720,
          boxSizing: 'border-box',
          border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
        }}>
          {[
            { id: 'play', label: isMobile ? '🎮 PLAY' : '🎮 PLAY DECK' },
            { id: 'saves', label: isMobile ? '💾 SAVES' : '💾 STORAGE & SAVES' },
            { id: 'keymapper', label: isMobile ? '⌨️ KEYS' : '⌨️ KEYBOARD MAP' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  flex: 1,
                  backgroundColor: isActive ? Tokens.Color.Accent.Surface[1] : 'transparent',
                  color: isActive ? Tokens.Color.Accent.Content[1] : Tokens.Color.Base.Content[2],
                  border: 'none',
                  borderRadius: Tokens.Radius.Small - 2,
                  padding: '10px 4px',
                  fontFamily: Tokens.Type.Expressive.fontFamily,
                  fontWeight: 'bold',
                  fontSize: 12,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  letterSpacing: '0.5px',
                  textAlign: 'center',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 1. PLAY DECK VIEW CONTAINER */}
      <div style={{
        width: '100%',
        display: (!isRomLoaded || activeTab === 'play') ? 'flex' : 'none',
        flexDirection: 'column',
        alignItems: 'center',
        gap: Tokens.Space.M,
      }}>
          {/* Main GBA Screen Frame */}
          <div 
            style={styles.displayContainer(isHovering)}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div style={styles.displayInner(!isRomLoaded)}>
              <ReactGbaJs volume={volume} scale={3} />
            </div>
            
            {!isRomLoaded && (
              <div style={styles.dropOverlay}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', backgroundColor: Tokens.Color.Base.Surface[3], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UploadCloud size={32} />
                </div>
                <h2 style={{ fontSize: 28, fontFamily: Tokens.Type.Expressive.fontFamily, color: Tokens.Color.Base.Content[1], margin: 0, letterSpacing: 1 }}>DROP GBA ROM HERE</h2>
                <p style={{ color: Tokens.Color.Base.Content[2], maxWidth: 400, margin: 0, lineHeight: 1.5, fontSize: 13 }}>
                  Drag and drop your .gba file anywhere in this area, or click below. Supports instant unzipping.
                </p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".gba,.zip" 
                  style={{ display: 'none' }}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  style={{ ...styles.buttonPrimary, padding: '16px 32px' }}
                >
                  BROWSE FILES
                </button>
              </div>
            )}
          </div>

          {/* Quick HUD / Action Strip below screen */}
          {isRomLoaded && (
            <div style={{
              width: '100%',
              maxWidth: 720,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: `2px ${Tokens.Space.S}px`,
              boxSizing: 'border-box'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: isPaused ? Tokens.Color.Feedback.Warning : Tokens.Color.Feedback.Success,
                  display: 'inline-block'
                }} />
                <span style={{ fontSize: 11, fontFamily: Tokens.Type.Mono.fontFamily, color: Tokens.Color.Base.Content[2] }}>
                  {isPaused ? "PAUSED" : "RUNNING ENGINES"}
                </span>
              </div>

              {/* Toggle controls view to let users declutter desktop screens */}
              <button
                onClick={() => setShowOnScreenControls(!showOnScreenControls)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: Tokens.Color.Base.Content[3],
                  fontFamily: Tokens.Type.Mono.fontFamily,
                  fontSize: 10,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  letterSpacing: '0.2px',
                  fontWeight: 'bold',
                }}
              >
                {showOnScreenControls ? "HIDE CONTROLS" : "SHOW CONTROLS"}
              </button>
            </div>
          )}

          {/* Dynamic Virtual Controls inside Play Deck */}
          {isRomLoaded && showOnScreenControls && (
            <div style={{ width: '100%', maxWidth: 720 }}>
              <GameControls onInput={handleMobileInput} />
            </div>
          )}

          {/* Inline Keyboard Guide Map (Desktop Helper) */}
          {isRomLoaded && !isMobile && (
            <div style={{
              width: '100%',
              maxWidth: 720,
              backgroundColor: Tokens.Color.Base.Surface[2],
              borderRadius: Tokens.Radius.Small,
              padding: Tokens.Space.M,
              border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
              boxSizing: 'border-box'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: Tokens.Space.S }}>
                <Keyboard size={14} color={Tokens.Color.Base.Content[2]} />
                <span style={{ fontSize: 11, fontFamily: Tokens.Type.Mono.fontFamily, fontWeight: 'bold', color: Tokens.Color.Base.Content[2] }}>
                  ACTIVE KEYBOARD SHORTCUTS
                </span>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
              }}>
                {[
                  { key: 'A', bind: keyMap.A.display, label: 'Button A' },
                  { key: 'B', bind: keyMap.B.display, label: 'Button B' },
                  { key: 'UP', bind: keyMap.UP.display, label: 'D-Pad Up' },
                  { key: 'DOWN', bind: keyMap.DOWN.display, label: 'D-Pad Down' },
                  { key: 'LEFT', bind: keyMap.LEFT.display, label: 'D-Pad Left' },
                  { key: 'RIGHT', bind: keyMap.RIGHT.display, label: 'D-Pad Right' },
                  { key: 'L', bind: keyMap.L.display, label: 'Trigger L' },
                  { key: 'R', bind: keyMap.R.display, label: 'Trigger R' },
                  { key: 'START', bind: keyMap.START.display, label: 'Start' },
                  { key: 'SELECT', bind: keyMap.SELECT.display, label: 'Select' },
                ].map((item) => (
                  <div key={item.key} style={{
                    backgroundColor: Tokens.Color.Base.Surface[3],
                    borderRadius: 4,
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    alignItems: 'center',
                    border: `1px solid ${Tokens.Color.Base.Surface[1]}`
                  }}>
                    <span style={{ fontSize: 9, color: Tokens.Color.Base.Content[3], textTransform: 'uppercase', fontWeight: 'bold' }}>{item.label}</span>
                    <kbd style={{
                      display: 'inline-block',
                      backgroundColor: Tokens.Color.Base.Surface[1],
                      border: `1px solid ${Tokens.Color.Base.Content[3]}`,
                      borderRadius: 4,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontWeight: 'bold',
                      color: Tokens.Color.Base.Content[1],
                      fontFamily: Tokens.Type.Mono.fontFamily,
                      textAlign: 'center'
                    }}>
                      {item.bind.toUpperCase()}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      {/* 2. STORAGE & SAVES TAB CONTAINER */}
      {isRomLoaded && activeTab === 'saves' && (
        <div style={{
          width: '100%',
          maxWidth: 720,
          backgroundColor: Tokens.Color.Base.Surface[2],
          borderRadius: Tokens.Radius.Medium,
          padding: Tokens.Space.L,
          border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
          display: 'flex',
          flexDirection: 'column',
          gap: Tokens.Space.L,
          boxSizing: 'border-box',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            borderBottom: `2px solid ${Tokens.Color.Base.Surface[3]}`,
            paddingBottom: Tokens.Space.S,
          }}>
            <h3 style={{
              fontSize: 16,
              fontFamily: Tokens.Type.Expressive.fontFamily,
              letterSpacing: 1.5,
              margin: 0,
              color: Tokens.Color.Base.Content[1],
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <Save size={16} /> SAVES & PROGRESS DECK
            </h3>
            <span style={{ fontSize: 10, fontFamily: Tokens.Type.Mono.fontFamily, color: Tokens.Color.Base.Content[3] }}>
              SLOT DATA STORED SECURELY IN BROWSER
            </span>
          </div>

          {/* Educational Notice */}
          <div style={{
            backgroundColor: Tokens.Color.Base.Surface[1],
            borderRadius: Tokens.Radius.Small,
            padding: Tokens.Space.M,
            border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
            fontSize: 12,
            lineHeight: 1.5,
            color: Tokens.Color.Base.Content[2],
          }}>
            <div style={{ fontWeight: 'bold', color: Tokens.Color.Base.Content[1], marginBottom: 4, fontFamily: Tokens.Type.Expressive.fontFamily, letterSpacing: 0.5 }}>
              💡 UNDERSTANDING SAVE TYPES:
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                <strong>Instant Slots &amp; State Files:</strong> Saves your exact microsecond. When loaded, you resume <em>instantly</em> right where you left off.
              </li>
              <li>
                <strong>Cart Memory (.sav):</strong> Standard battery save data (like cartridge savings inside Pokémon or Zelda). Loading a <code>.sav</code> file automatically reboot-resets the GBA console so the game reads your save file at booting!
              </li>
            </ul>
          </div>

          {/* Quick Snapshot Slots */}
          <div>
            <div style={{ fontFamily: Tokens.Type.Mono.fontFamily, fontSize: 10, color: Tokens.Color.Base.Content[3], marginBottom: Tokens.Space.S, textTransform: 'uppercase' }}>
              INSTANT BROWSER QUICK-SLOTS
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: Tokens.Space.M,
            }}>
              {[1, 2, 3].map((slotId) => {
                const info = slotMeta[slotId];
                return (
                  <div key={slotId} style={{
                    backgroundColor: Tokens.Color.Base.Surface[3],
                    borderRadius: Tokens.Radius.Small,
                    padding: Tokens.Space.M,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontFamily: Tokens.Type.Mono.fontFamily, fontWeight: 'bold', color: Tokens.Color.Base.Content[1] }}>
                          SLOT 0{slotId}
                        </span>
                        <span style={{
                          fontSize: 9,
                          fontFamily: Tokens.Type.Mono.fontFamily,
                          color: info ? Tokens.Color.Feedback.Success : Tokens.Color.Base.Content[3],
                          backgroundColor: info ? 'rgba(46, 204, 113, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                          padding: '2px 6px',
                          borderRadius: 4,
                          fontWeight: 'bold',
                        }}>
                          {info ? 'ACTIVE' : 'EMPTY'}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: Tokens.Color.Base.Content[2], marginTop: 8, minHeight: 34, lineHeight: 1.3 }}>
                        {info ? (
                          <div>
                            <div style={{ fontWeight: 'medium', color: Tokens.Color.Base.Content[1] }}>
                              {new Date(info.timestamp).toLocaleTimeString()}
                            </div>
                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 10, opacity: 0.7, marginTop: 2 }}>
                              {info.romTitle}
                            </div>
                          </div>
                        ) : (
                          'No snapshot checkpoints'
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => saveSlot(slotId)}
                        style={{
                          backgroundColor: Tokens.Color.Base.Surface[1],
                          color: Tokens.Color.Base.Content[1],
                          border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
                          borderRadius: Tokens.Radius.Small,
                          flex: 1,
                          fontSize: 11,
                          fontWeight: 'bold',
                          padding: '8px 0',
                          cursor: 'pointer',
                          fontFamily: Tokens.Type.Expressive.fontFamily,
                          transition: 'all 0.15s',
                        }}
                      >
                        SAVE
                      </button>
                      <button
                        disabled={!info}
                        onClick={() => loadSlot(slotId)}
                        style={{
                          backgroundColor: info ? Tokens.Color.Accent.Surface[1] : 'transparent',
                          color: info ? Tokens.Color.Accent.Content[1] : Tokens.Color.Base.Content[3],
                          border: info ? 'none' : `1px solid ${Tokens.Color.Base.Surface[1]}`,
                          borderRadius: Tokens.Radius.Small,
                          flex: 1,
                          fontSize: 11,
                          fontWeight: 'bold',
                          padding: '8px 0',
                          cursor: info ? 'pointer' : 'not-allowed',
                          fontFamily: Tokens.Type.Expressive.fontFamily,
                          transition: 'all 0.15s',
                        }}
                      >
                        LOAD
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Harddrive Exports / Imports */}
          <div>
            <div style={{ fontFamily: Tokens.Type.Mono.fontFamily, fontSize: 10, color: Tokens.Color.Base.Content[3], marginBottom: Tokens.Space.S, textTransform: 'uppercase' }}>
              HARDDRIVE FILE BACKUPS (SAVE &amp; RESTORE)
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: Tokens.Space.M,
            }}>
              {/* Instant State Snapshots File Backup */}
              <div style={{
                backgroundColor: Tokens.Color.Base.Surface[3],
                borderRadius: Tokens.Radius.Small,
                padding: Tokens.Space.M,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: Tokens.Space.M,
              }}>
                <div>
                  <div style={{ fontFamily: Tokens.Type.Mono.fontFamily, fontSize: 10, color: Tokens.Color.Base.Content[3], textTransform: 'uppercase' }}>
                    MICROSECOND INSTANT STATE
                  </div>
                  <h4 style={{ fontSize: 16, margin: '4px 0', fontFamily: Tokens.Type.Expressive.fontFamily, color: Tokens.Color.Base.Content[1] }}>
                    EXPORT/IMPORT STATE (.STATE)
                  </h4>
                  <p style={{ fontSize: 12, color: Tokens.Color.Base.Content[2], margin: 0, lineHeight: 1.4 }}>
                    Saves exactly what's on screen. Drag or upload to load this exact second back.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button
                    onClick={exportAllStates}
                    style={{ ...styles.buttonSecondary, fontSize: 12, padding: '10px 14px', gap: 6, flex: 1, border: '1px solid #3f3f46' }}
                  >
                    <Download size={14} /> EXPORT .STATE
                  </button>
                  
                  <label style={{
                    ...styles.buttonSecondary,
                    fontSize: 12,
                    padding: '10px 14px',
                    gap: 6,
                    flex: 1,
                    cursor: 'pointer',
                    border: '1px solid #3f3f46',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Upload size={14} /> IMPORT .STATE
                    <input
                      type="file"
                      accept=".json,.state"
                      onChange={importStateFromFile}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              {/* Cart SRAM Battery save Backup */}
              <div style={{
                backgroundColor: Tokens.Color.Base.Surface[3],
                borderRadius: Tokens.Radius.Small,
                padding: Tokens.Space.M,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: Tokens.Space.M,
              }}>
                <div>
                  <div style={{ fontFamily: Tokens.Type.Mono.fontFamily, fontSize: 10, color: Tokens.Color.Base.Content[3], textTransform: 'uppercase' }}>
                    STANDARD GAME CARTRIDGE SAVE
                  </div>
                  <h4 style={{ fontSize: 16, margin: '4px 0', fontFamily: Tokens.Type.Expressive.fontFamily, color: Tokens.Color.Base.Content[1] }}>
                    EXPORT/IMPORT MEMORY (.SAV)
                  </h4>
                  <p style={{ fontSize: 12, color: Tokens.Color.Base.Content[2], margin: 0, lineHeight: 1.4 }}>
                    Standard retro save file. Game will automatically boot up to load the cartridge memory cleanly.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button
                    onClick={exportBatterySave}
                    style={{ ...styles.buttonSecondary, fontSize: 12, padding: '10px 14px', gap: 6, flex: 1, border: '1px solid #3f3f46' }}
                  >
                    <Download size={14} /> EXPORT .SAV
                  </button>
                  
                  <label style={{
                    ...styles.buttonSecondary,
                    fontSize: 12,
                    padding: '10px 14px',
                    gap: 6,
                    flex: 1,
                    cursor: 'pointer',
                    border: '1px solid #3f3f46',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Upload size={14} /> IMPORT .SAV
                    <input
                      type="file"
                      accept=".sav"
                      onChange={importBatterySave}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. KEYBOARD MAP / REMAPPER TAB CONTAINER */}
      {isRomLoaded && activeTab === 'keymapper' && (
        <div style={{
          width: '100%',
          maxWidth: 720,
          backgroundColor: Tokens.Color.Base.Surface[2],
          borderRadius: Tokens.Radius.Medium,
          padding: Tokens.Space.L,
          border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
          display: 'flex',
          flexDirection: 'column',
          gap: Tokens.Space.L,
          boxSizing: 'border-box',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `2px solid ${Tokens.Color.Base.Surface[3]}`,
            paddingBottom: Tokens.Space.S,
          }}>
            <h3 style={{
              fontSize: 16,
              fontFamily: Tokens.Type.Expressive.fontFamily,
              letterSpacing: 1.5,
              margin: 0,
              color: Tokens.Color.Base.Content[1],
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <Keyboard size={16} /> KEYBOARD CUSTOM MAPPER
            </h3>
            
            <button
              onClick={() => {
                setKeyMap(DEFAULT_KEY_MAP);
                showToast("CONTROLS RESET TO DEFAULTS!");
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'transparent',
                border: `1px solid ${Tokens.Color.Base.Content[3]}`,
                color: Tokens.Color.Base.Content[1],
                borderRadius: Tokens.Radius.Small,
                padding: '4px 10px',
                fontSize: 10,
                fontFamily: Tokens.Type.Mono.fontFamily,
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.15s',
              }}
            >
              <RotateCcw size={10} /> RESET ALL
            </button>
          </div>

          <div style={{
            backgroundColor: Tokens.Color.Base.Surface[1],
            borderRadius: Tokens.Radius.Small,
            padding: Tokens.Space.M,
            border: `1px solid ${Tokens.Color.Base.Surface[3]}`,
            fontSize: 12,
            lineHeight: 1.4,
            color: Tokens.Color.Base.Content[2],
          }}>
            <strong>🎮 CLICK ANY GBA BUTTON BELOW TO REBIND IT:</strong>
            <p style={{ margin: '4px 0 0 0', fontSize: 11 }}>
              Once clicked, press any key on your hardware keyboard to bind it instantly. High-fidelity input handles standard typing, numeric keypads and modern arrows!
            </p>
          </div>

          {/* Grid layout of GBA control mappings */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: Tokens.Space.S,
          }}>
            {[
              { id: 'UP', label: 'D-Pad ▲' },
              { id: 'DOWN', label: 'D-Pad ▼' },
              { id: 'LEFT', label: 'D-Pad ◀' },
              { id: 'RIGHT', label: 'D-Pad ▶' },
              { id: 'A', label: 'Button A' },
              { id: 'B', label: 'Button B' },
              { id: 'L', label: 'Trigger L' },
              { id: 'R', label: 'Trigger R' },
              { id: 'START', label: 'START' },
              { id: 'SELECT', label: 'SELECT' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setActiveMappingKey(btn.id)}
                style={{
                  backgroundColor: Tokens.Color.Base.Surface[3],
                  border: `1px solid ${Tokens.Color.Base.Surface[1]}`,
                  borderRadius: Tokens.Radius.Small,
                  padding: Tokens.Space.M,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'border-color 0.15s, transform 0.1s',
                }}
              >
                <span style={{
                  fontSize: 10,
                  fontFamily: Tokens.Type.Mono.fontFamily,
                  color: Tokens.Color.Base.Content[3],
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {btn.label}
                </span>

                <kbd style={{
                  backgroundColor: Tokens.Color.Base.Surface[1],
                  border: `1px solid ${Tokens.Color.Base.Content[2]}`,
                  borderRadius: 4,
                  padding: '4px 10px',
                  fontFamily: Tokens.Type.Mono.fontFamily,
                  fontSize: 13,
                  fontWeight: 'bold',
                  color: Tokens.Color.Base.Content[1],
                  boxShadow: '0 2px 0 rgba(0,0,0,0.5)',
                  minWidth: 40,
                  textAlign: 'center'
                }}>
                  {keyMap[btn.id]?.display.toUpperCase() || 'NONE'}
                </kbd>

                <span style={{ fontSize: 9, color: Tokens.Color.Base.Content[3] }}>
                  TAP TO BIND
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Floating Pop-Up Overlay Modal for active keyboard remappings */}
      {activeMappingKey && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999,
          padding: Tokens.Space.M,
        }}>
          <div style={{
            backgroundColor: Tokens.Color.Base.Surface[2],
            border: `2px solid ${Tokens.Color.Accent.Surface[1]}`,
            borderRadius: Tokens.Radius.Medium,
            padding: Tokens.Space.XL,
            textAlign: 'center',
            maxWidth: 380,
            width: '100%',
            boxSizing: 'border-box',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
          }}>
            <div style={{
              fontSize: 12,
              fontFamily: Tokens.Type.Mono.fontFamily,
              color: Tokens.Color.Feedback.Warning,
              marginBottom: Tokens.Space.S,
              textTransform: 'uppercase',
              fontWeight: 'bold',
              letterSpacing: '1px',
            }}>
              Mapping Input Button: {activeMappingKey}
            </div>
            
            <motion.div 
              animate={{ opacity: [1, 0.4, 1] }} 
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              style={{
                fontSize: 22,
                fontFamily: Tokens.Type.Expressive.fontFamily,
                color: Tokens.Color.Base.Content[1],
                marginBottom: Tokens.Space.M,
                letterSpacing: '0.5px',
              }}
            >
              PRESS ANY KEY...
            </motion.div>
            
            <p style={{
              fontSize: 12,
              color: Tokens.Color.Base.Content[2],
              margin: 0,
              lineHeight: '1.5',
            }}>
              Press a key on your keyboard to assign. Press <strong style={{ color: Tokens.Color.Base.Content[1] }}>ESC</strong> to abort and cancel this rebinding.
            </p>
          </div>
        </div>
      )}

      {/* Swiss Custom Notification Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          backgroundColor: '#ffffff',
          color: '#000000',
          padding: '12px 24px',
          borderRadius: Tokens.Radius.Small,
          fontSize: 12,
          fontWeight: 'bold',
          letterSpacing: 0.5,
          fontFamily: Tokens.Type.Readable.fontFamily,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', backgroundColor: Tokens.Color.Feedback.Success }} />
          {toastMessage.toUpperCase()}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <div style={styles.container}>
      <GbaProvider>
        <EmulatorScreen />
      </GbaProvider>
    </div>
  );
}
