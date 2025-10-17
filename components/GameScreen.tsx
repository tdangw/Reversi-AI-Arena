import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { getAIMove } from '../services/aiService';
import type { Player, BoardState, GameTheme, PieceStyle, BotProfile, Avatar, Emoji, PieceEffect, VictoryEffect, BoomEffect } from '../types';
import Modal from './Modal';
import { COIN_REWARD, XP_REWARD, TURN_TIME, getXpForNextLevel, EMOJIS, EffectStyles, VictoryAndBoomStyles, ALL_COSMETICS, MUSIC_TRACKS, BOARD_SIZE } from '../constants';
import { useGameState } from '../context/GameStateContext';
import { useSound, type SoundEffect } from '../hooks/useSound';

// --- Helper Hooks and Functions ---
const useAnimatedCounter = (endValue: number, start: boolean, duration = 1200) => {
    const [count, setCount] = useState(0);
    const frameRef = React.useRef<number | null>(null);

    useEffect(() => {
        if (start) {
            let startTimestamp: number | null = null;
            const step = (timestamp: number) => {
                if (!startTimestamp) startTimestamp = timestamp;
                const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                setCount(Math.floor(progress * endValue));
                if (progress < 1) {
                    frameRef.current = requestAnimationFrame(step);
                }
            };
            frameRef.current = requestAnimationFrame(step);
        } else {
             setCount(0);
        }
        return () => {
             if(frameRef.current) cancelAnimationFrame(frameRef.current);
        };
    }, [endValue, duration, start]);
    return count;
};

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// --- GameCell Component ---
interface GameCellProps {
  state: Player | null;
  onClick: () => void;
  piece: PieceStyle;
  theme: GameTheme;
  playPlacementEffect: boolean;
  isLastMove: boolean;
  effect: PieceEffect;
  isValidMove: boolean;
  isFlipped: boolean;
  flipDelay: number;
}

const GameCell: React.FC<GameCellProps> = React.memo(({ state, onClick, piece, theme, playPlacementEffect, isLastMove, effect, isValidMove, isFlipped, flipDelay }) => {
  const PieceComponent = piece.component;
  const effectIdClass = `animate-effect_${effect.id.split('_')[1]}`;

  // The state prop is the *new* color of the piece after the flip.
  const toColor = state === 'X' ? 'black' : 'white';
  const fromColor = state === 'X' ? 'white' : 'black';

  return (
    <div
      className={`w-full h-full flex items-center justify-center cursor-pointer group relative ${theme.cellBg} overflow-hidden`}
      onClick={onClick}
    >
      <div className={`absolute inset-0 border-r border-b ${theme.gridColor}`}></div>
      {isValidMove && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-1/3 h-1/3 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors duration-200"></div>
        </div>
      )}
      
      <div className={`w-full h-full relative transition-all duration-200 p-1`}>
        {state && (
            isFlipped ? (
                // This div handles the 3D flip animation.
                // It contains two faces: the original color (front) and the new color (back).
                // CSS animations rotate this container to create the flip effect.
                <div 
                    className="piece-flipper animate-flip-effect"
                    style={{ 
                        animationDelay: `${flipDelay}ms`,
                        animationFillMode: 'forwards'
                    }}
                >
                    <div className="front-face">
                        <PieceComponent color={fromColor} />
                    </div>
                    <div className="back-face">
                        <PieceComponent color={toColor} />
                    </div>
                </div>
            ) : (
                // This div handles the initial piece placement effect (e.g., drop, flash).
                <div className={playPlacementEffect ? effectIdClass : ''}>
                    <div className={isLastMove ? 'last-move-highlight' : ''}>
                        <PieceComponent color={toColor} />
                    </div>
                </div>
            )
        )}
      </div>
    </div>
  );
});


// --- GameBoard Component ---
interface GameBoardProps {
  board: BoardState;
  onCellClick: (row: number, col: number) => void;
  piece: PieceStyle;
  theme: GameTheme;
  lastMove: {row: number, col: number} | null;
  effect: PieceEffect;
  validMoves: {row: number, col: number}[];
  lastFlipped: {row: number, col: number}[];
}

const GameBoard: React.FC<GameBoardProps> = ({ board, onCellClick, piece, theme, lastMove, effect, validMoves, lastFlipped }) => {
  const isFlipped = (row: number, col: number) => lastFlipped.some(c => c.row === row && c.col === col);
  
  // Calculates a delay for each piece's flip animation to create a ripple effect.
  // The delay is proportional to the distance from the piece that was just placed.
  const getFlipDelay = useCallback((row: number, col: number) => {
    if (!lastMove || !isFlipped(row, col)) return 0;
    const dist = Math.sqrt(Math.pow(row - lastMove.row, 2) + Math.pow(col - lastMove.col, 2));
    return dist * 80; // 80ms delay per unit of distance
  }, [lastMove, lastFlipped]);

  return (
    <div
        className={`grid border-t border-l ${theme.gridColor}`}
        style={{ gridTemplateColumns: `repeat(${board.length}, minmax(0, 1fr))`}}
      >
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div key={`${rowIndex}-${colIndex}`} className="aspect-square">
                <GameCell
                  state={cell}
                  onClick={() => onCellClick(rowIndex, colIndex)}
                  piece={piece}
                  theme={theme}
                  playPlacementEffect={lastMove?.row === rowIndex && lastMove?.col === colIndex}
                  isLastMove={lastMove?.row === rowIndex && lastMove?.col === colIndex}
                  effect={effect}
                  isValidMove={validMoves.some(m => m.row === rowIndex && m.col === colIndex)}
                  isFlipped={isFlipped(rowIndex, colIndex)}
                  flipDelay={getFlipDelay(rowIndex, colIndex)}
                />
            </div>
          ))
        )}
      </div>
  );
};

// --- PlayerInfo Component ---
interface PlayerInfoProps {
    name: string;
    avatar: string;
    level: number;
    player: Player;
    align: 'left' | 'right';
    isCurrent: boolean;
    piece: PieceStyle;
    skillLevel?: 'easy' | 'medium' | 'hard';
    pieceCount: number;
}
const PlayerInfo = React.forwardRef<HTMLDivElement, PlayerInfoProps>(({ name, avatar, level, player, align, isCurrent, piece, skillLevel, pieceCount }, ref) => {
    const PieceComponent = piece.component;
    const glowClass = isCurrent ? 'shadow-lg shadow-yellow-500/50' : '';
    const borderColorMap = { easy: 'border-green-500', medium: 'border-purple-500', hard: 'border-orange-500' };
    const borderColor = skillLevel ? borderColorMap[skillLevel] : '';

    return (
        <div ref={ref} className={`flex items-center gap-3 relative ${align === 'right' ? 'flex-row-reverse' : ''}`}>
            <img src={avatar} alt={`${name}'s avatar`} className={`w-14 h-14 rounded-full transition-all duration-300 ${glowClass} bg-slate-700 object-cover ${skillLevel ? `border-2 ${borderColor}`: ''}`} style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }} />
            <div className={`${align === 'right' ? 'text-right' : ''} text-shadow`}>
                <h3 className="font-bold text-white text-lg">{name}</h3>
                <p className="text-slate-400 text-sm mb-1">Lv. {level}</p>
                <div className={`flex items-center gap-2 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-5 h-5"><PieceComponent color={player === 'X' ? 'black' : 'white'} /></div>
                    <p className="text-white font-bold text-lg">{pieceCount}</p>
                </div>
            </div>
        </div>
    )
});

// --- GameOver Modal Content ---
const GameOverScreen: React.FC<{show: boolean, winner: Player | 'draw' | 'timeout' | null, timedOutPlayer: Player | null, playerMark: Player, onReset: () => void, onExit: () => void, playerLevel: number, playerXp: number, finalScores: {X: number, O: number} }> = ({show, winner, timedOutPlayer, playerMark, onReset, onExit, playerLevel, playerXp, finalScores}) => {
    const [leaveCountdown, setLeaveCountdown] = useState(10);
    const [animationStage, setAnimationStage] = useState<'start' | 'filling' | 'levelUp' | 'done'>('start');
    const [displayLevel, setDisplayLevel] = useState(playerLevel);

    const isWin = winner === playerMark;
    const isDraw = winner === 'draw';
    const didPlayerTimeout = timedOutPlayer === playerMark;
    
    const outcome = didPlayerTimeout ? 'loss' : isWin ? 'win' : isDraw ? 'draw' : 'loss';
    const xpEarned = show ? XP_REWARD[outcome] : 0;
    const coinsEarned = show ? COIN_REWARD[outcome] : 0;
    
    // Calculate level up logic for display
    const { didLevelUp, newLevel, finalXp } = useMemo(() => {
      if (!show) return { didLevelUp: false, newLevel: playerLevel, finalXp: playerXp };
      let currentLevel = playerLevel;
      let currentXp = playerXp + xpEarned;
      let xpForNext = getXpForNextLevel(currentLevel);
      let hasLeveledUp = false;
      while (currentXp >= xpForNext) {
        hasLeveledUp = true;
        currentXp -= xpForNext;
        currentLevel++;
        xpForNext = getXpForNextLevel(currentLevel);
      }
      return { didLevelUp: hasLeveledUp, newLevel: currentLevel, finalXp: currentXp };
    }, [show, playerLevel, playerXp, xpEarned]);


    const initialXpPercent = (playerXp / getXpForNextLevel(playerLevel)) * 100;
    const finalXpPercent = didLevelUp ? 100 : ((playerXp + xpEarned) / getXpForNextLevel(playerLevel)) * 100;
    const newLevelXpPercent = (finalXp / getXpForNextLevel(newLevel)) * 100;
    
    const animatedCoins = useAnimatedCounter(coinsEarned, animationStage !== 'start');
    const animatedXp = useAnimatedCounter(xpEarned, animationStage !== 'start');
    
    const title = useMemo(() => {
        if (winner === 'timeout') return didPlayerTimeout ? "TIME'S UP!" : "OPPONENT TIMED OUT";
        if (isWin) return "YOU WIN!";
        if (isDraw) return "IT'S A DRAW!";
        return "YOU LOSE!";
    }, [winner, didPlayerTimeout, isWin, isDraw]);

    const titleColor = outcome === 'win' ? "text-green-400" : outcome === 'draw' ? "text-yellow-400" : "text-red-500";
    
    useEffect(() => {
        let countdownInterval: ReturnType<typeof setInterval> | null = null;
        let animationTimer: ReturnType<typeof setTimeout> | null = null;
        if (show) {
            setLeaveCountdown(10);
            countdownInterval = setInterval(() => setLeaveCountdown(prev => (prev <= 1 ? 0 : prev - 1)), 1000);
            const exitTimer = setTimeout(onExit, 10000);
            
            animationTimer = setTimeout(() => {
              setAnimationStage('filling');
              if (didLevelUp) {
                setTimeout(() => setAnimationStage('levelUp'), 1200);
                setTimeout(() => { setDisplayLevel(newLevel); setAnimationStage('done'); }, 1700);
              } else {
                setTimeout(() => setAnimationStage('done'), 1200);
              }
            }, 500);

            return () => {
                if(countdownInterval) clearInterval(countdownInterval);
                if(animationTimer) clearTimeout(animationTimer);
                clearTimeout(exitTimer);
            };
        } else {
            setAnimationStage('start');
            setDisplayLevel(playerLevel);
        }
    }, [show, onExit, didLevelUp, newLevel, playerLevel]);


    return (
        <div className={`fixed inset-0 bg-black/80 flex items-center justify-center z-40 transition-opacity duration-500 ${show ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className={`text-center transition-all duration-500 ${show ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
                <h1 className={`text-7xl font-black ${titleColor} mb-4`}>{title}</h1>
                <p className="text-2xl font-bold text-white mb-6">Final Score: {finalScores.X} - {finalScores.O}</p>
                
                <div className="bg-slate-800 rounded-xl p-6 w-80 mx-auto border border-slate-700 relative">
                     {animationStage === 'levelUp' && (
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-3xl font-bold text-yellow-300 animate-bounce">LEVEL UP!</div>
                    )}
                    <div className="text-left mb-4">
                        <div className="flex justify-between items-baseline mb-1">
                            <span className="font-semibold text-white">Level {displayLevel}</span>
                             <span className={`text-sm bg-pink-500 text-white font-bold px-2 py-0.5 rounded-full transition-transform duration-300 ${animationStage === 'levelUp' ? 'scale-150' : ''}`}>{displayLevel}</span>
                        </div>
                        <div className="bg-slate-700 h-4 rounded-full overflow-hidden relative">
                             <div 
                                className="bg-pink-500 h-full absolute transition-all duration-1000 ease-out" 
                                style={{
                                    width: animationStage === 'start' ? `${initialXpPercent}%` 
                                         : animationStage === 'filling' ? `${finalXpPercent}%`
                                         : animationStage === 'levelUp' ? '100%'
                                         : `${newLevelXpPercent}%`,
                                    transitionDuration: animationStage === 'done' && didLevelUp ? '0s' : '1s',
                                }}
                            ></div>
                        </div>
                        <p className="text-right text-sm text-slate-400 mt-1">
                            {animationStage === 'done' && didLevelUp ? finalXp : playerXp + animatedXp}
                            /
                            {getXpForNextLevel(displayLevel)}
                        </p>
                    </div>

                    <h2 className="font-bold text-slate-300 mb-2">REWARDS</h2>
                     <div className="bg-slate-900/50 rounded-lg p-3 flex justify-around">
                        <div className="flex flex-col items-center">
                            <span className="text-2xl">💰</span>
                            <span className={`font-bold text-yellow-400 text-xl transition-opacity duration-500 ${animationStage !== 'start' ? 'opacity-100' : 'opacity-0'}`}>+{animatedCoins}</span>
                        </div>
                         <div className="flex flex-col items-center">
                            <span className="text-2xl">✨</span>
                            <span className={`font-bold text-purple-400 text-xl transition-opacity duration-500 ${animationStage !== 'start' ? 'opacity-100' : 'opacity-0'}`}>+{animatedXp} XP</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 space-y-3">
                    <button onClick={onReset} className="w-full max-w-sm bg-green-500 hover:bg-green-400 text-black font-bold py-3 px-6 rounded-lg transition-colors text-lg">
                        Play again!
                    </button>
                    <button onClick={onExit} className="w-full max-w-sm bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                        Leave room ({leaveCountdown})
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Smooth Timer Bar ---
const SmoothTimerBar: React.FC<{ currentPlayer: Player | null; isPaused: boolean; isGameOver: boolean }> = React.memo(({ currentPlayer, isPaused, isGameOver }) => {
    const [visualTime, setVisualTime] = useState(TURN_TIME);
    const animationFrameRef = useRef<number | null>(null);
    const turnStartTimeRef = useRef<number>(0);
    const pauseTimeRef = useRef<number>(0);
    const lastPlayerRef = useRef<Player|null>(null);

    useEffect(() => {
        if (currentPlayer !== lastPlayerRef.current) {
            turnStartTimeRef.current = Date.now();
            pauseTimeRef.current = 0;
            setVisualTime(TURN_TIME);
            lastPlayerRef.current = currentPlayer;
        }
    }, [currentPlayer]);
    
    useEffect(() => {
        if (isPaused && pauseTimeRef.current === 0) {
            pauseTimeRef.current = Date.now();
        } else if (!isPaused && pauseTimeRef.current > 0) {
            const pauseDuration = Date.now() - pauseTimeRef.current;
            turnStartTimeRef.current += pauseDuration;
            pauseTimeRef.current = 0;
        }
    }, [isPaused]);

    useEffect(() => {
        const animate = () => {
            if (!isPaused && !isGameOver && currentPlayer) {
                const elapsed = Date.now() - turnStartTimeRef.current;
                const remaining = Math.max(0, TURN_TIME - elapsed / 1000);
                setVisualTime(remaining);
            }
            animationFrameRef.current = requestAnimationFrame(animate);
        };
        animationFrameRef.current = requestAnimationFrame(animate);
        return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
    }, [currentPlayer, isPaused, isGameOver]);

    const shouldAnimate = !isGameOver && !isPaused && currentPlayer;
    const percentage = (visualTime / TURN_TIME) * 100;
    const timeBarColor = percentage < 30 ? 'bg-red-500' : percentage < 70 ? 'bg-yellow-400' : 'bg-green-400';
    
    return (
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className={`h-full ${timeBarColor} rounded-full`} style={{ width: `${percentage}%`, transition: shouldAnimate ? 'none' : 'width 0.3s ease-in-out' }}/>
        </div>
    );
});

// --- GameScreen Main Component ---
interface GameScreenProps {
  bot: BotProfile;
  onExit: () => void;
  theme: GameTheme;
  piece: PieceStyle;
  playerInfo: { name: string, level: number, avatar: Avatar, xp: number, wins: number, losses: number };
  activeEffect: PieceEffect;
  activeVictoryEffect: VictoryEffect;
  activeBoomEffect: BoomEffect;
  isPaused: boolean;
  onOpenShop: () => void;
  onOpenInventory: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ bot, onExit, theme, piece, playerInfo, activeEffect, activeVictoryEffect, activeBoomEffect, isPaused, onOpenShop, onOpenInventory }) => {
    const playerMark: Player = 'X';
    const aiMark: Player = 'O';

    const { board, currentPlayer, winner, isGameOver, makeMove, resetGameForRematch, totalGameTime, resign, gameId, getValidMoves, turnHistory, undoMove } = useGameLogic(playerMark, isPaused);
    const { gameState, toggleSound, toggleMusic, consumeEmoji, equipMusic, applyGameResult, setSoundVolume, setMusicVolume, spendCoins } = useGameState();
    const { playSound } = useSound();

    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isEmojiPanelOpen, setEmojiPanelOpen] = useState(false);
    const [isUndoModalOpen, setIsUndoModalOpen] = useState(false);
    const [lastMove, setLastMove] = useState<{row: number, col: number} | null>(null);
    const [lastFlipped, setLastFlipped] = useState<{row: number, col: number}[]>([]);
    const [showGameOverModal, setShowGameOverModal] = useState(false);
    const [showVictoryEffects, setShowVictoryEffects] = useState(false);
    const [winnerPlayer, setWinnerPlayer] = useState<Player | null>(null);
    const [boomCoords, setBoomCoords] = useState<{ winner?: DOMRect; loser?: DOMRect } | null>(null);
    const [gameOverMessage, setGameOverMessage] = useState<string | null>(null);
    
    const [playerEmoji, setPlayerEmoji] = useState<string | null>(null);
    const [aiEmoji, setAiEmoji] = useState<string | null>(null);
    
    const isAiThinkingRef = useRef(false);
    const playerAvatarRef = useRef<HTMLDivElement>(null);
    const botAvatarRef = useRef<HTMLDivElement>(null);

    const validMoves = useMemo(() => currentPlayer === playerMark ? getValidMoves(playerMark) : [], [currentPlayer, playerMark, getValidMoves]);
    
    const pieceCounts = useMemo(() => {
      let x = 0, o = 0;
      board.forEach(row => row.forEach(cell => {
        if(cell === 'X') x++;
        if(cell === 'O') o++;
      }));
      return {X: x, O: o};
    }, [board]);

    const ownedEmojis = useMemo(() => {
        const ownedPermanentEmojiIds = new Set(gameState.ownedCosmeticIds.filter(id => id.startsWith('emoji_')));
        const ownedConsumableEmojiIds = new Set(Object.keys(gameState.emojiInventory).filter(id => (gameState.emojiInventory[id] || 0) > 0));
        const allOwnedEmojiIds = new Set([...ownedPermanentEmojiIds, ...ownedConsumableEmojiIds]);
        return EMOJIS.filter(e => allOwnedEmojiIds.has(e.id));
    }, [gameState.ownedCosmeticIds, gameState.emojiInventory]);

    // This effect is crucial for fixing the animation rendering bug.
    // After a move, it waits for all animations to finish, then clears the 'lastFlipped' state.
    // This forces React to re-render the cells in their final, correct color state.
    useEffect(() => {
        if (lastFlipped.length > 0) {
            // The longest possible animation is ~1400ms (max distance delay + flip duration).
            // A 1500ms timeout provides a safe buffer.
            const timer = setTimeout(() => {
                setLastFlipped([]);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [lastFlipped]);

    const showEmoji = (emoji: Emoji, isPlayer: boolean) => {
        const emojiChar = emoji.emoji;
        if (isPlayer) {
            setPlayerEmoji(emojiChar);
            setEmojiPanelOpen(false);
            if (ALL_COSMETICS.find(c => c.id === emoji.id)?.price ?? 0 > 0) {
                consumeEmoji(emoji.id);
            }
            setTimeout(() => setPlayerEmoji(null), 3000);
        } else {
            setAiEmoji(emojiChar);
            setTimeout(() => setAiEmoji(null), 3000);
        }
    };
    
    const handleGameReset = useCallback(() => {
        playSound('select');
        setShowGameOverModal(false);
        setGameOverMessage(null);
        setShowVictoryEffects(false);
        setBoomCoords(null);
        setWinnerPlayer(null);
        resetGameForRematch('X');
    }, [resetGameForRematch, playSound]);

    useEffect(() => {
        if (isGameOver && winner) {
            const timedOutPlayer = winner === 'timeout' ? currentPlayer : null;
            const result = timedOutPlayer === playerMark ? 'loss' : winner === playerMark ? 'win' : winner === 'draw' ? 'draw' : 'loss';
            
            if (bot?.id) applyGameResult(result, bot.id, gameId);

            if (result === 'win') { playSound('win'); playSound('announce_win'); setGameOverMessage('You Win!'); } 
            else if (result === 'loss') { playSound('lose'); playSound('announce_lose'); setGameOverMessage('You Lose!'); } 
            else { setGameOverMessage('Draw!'); }

            const victoryEffectsTimer = setTimeout(() => {
                setGameOverMessage(null);
                if (winner !== 'draw' && winner !== 'timeout') {
                    setWinnerPlayer(winner as Player);
                    setShowVictoryEffects(true);
                }
            }, 2000);

            const modalTimer = setTimeout(() => {
                setShowVictoryEffects(false);
                setShowGameOverModal(true);
                playSound('summary');
            }, 5000);

            return () => { clearTimeout(victoryEffectsTimer); clearTimeout(modalTimer); };
        }
    }, [isGameOver, winner, playerMark, currentPlayer, aiMark, playSound, applyGameResult, bot?.id, gameId]);
    
    useEffect(() => {
        if (boomCoords) {
            const timer = setTimeout(() => playSound('boom'), 350);
            return () => clearTimeout(timer);
        }
    }, [boomCoords, playSound]);

    useEffect(() => {
        if (showVictoryEffects && winnerPlayer) {
            const winnerRect = (winnerPlayer === playerMark ? playerAvatarRef.current : botAvatarRef.current)?.getBoundingClientRect();
            const loserRect = (winnerPlayer === playerMark ? botAvatarRef.current : playerAvatarRef.current)?.getBoundingClientRect();
            if (winnerRect && loserRect && winnerRect.width > 0 && loserRect.width > 0) {
                setBoomCoords({ winner: winnerRect, loser: loserRect });
            }
        } else {
            setBoomCoords(null);
        }
    }, [showVictoryEffects, winnerPlayer, playerMark]);

    const fullMakeMove = useCallback((row: number, col: number) => {
        playSound('flip');
        const flipped = makeMove(row, col);
        if(flipped) {
            setLastFlipped(flipped);
        } else {
            setLastFlipped([]);
        }
        setLastMove({row, col});
    }, [makeMove, playSound]);

    useEffect(() => {
        if (isPaused || isGameOver || currentPlayer !== aiMark) {
            isAiThinkingRef.current = false;
            return;
        }
        if (isAiThinkingRef.current) return;
        isAiThinkingRef.current = true;
        
        // This delay is critical. It gives the player's flip animation time to complete
        // before the AI calculates and makes its move, preventing visual glitches.
        const aiTurnTimer = setTimeout(() => {
            if (Math.random() < 0.15) {
                setTimeout(() => showEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)], false), 500);
            }

            getAIMove(board, aiMark, bot.skillLevel).then(({ row, col }) => {
                if (row !== -1 && isAiThinkingRef.current && !isGameOver) {
                    fullMakeMove(row, col);
                }
                isAiThinkingRef.current = false;
            }).catch((err) => {
                console.error("AI failed to make a move:", err);
                isAiThinkingRef.current = false;
            });
        }, 1500);

        return () => clearTimeout(aiTurnTimer);

    }, [currentPlayer, isGameOver, board, isPaused, aiMark, bot, fullMakeMove]);

    const handleCellClick = (row: number, col: number) => {
        if (currentPlayer === playerMark) {
            fullMakeMove(row, col);
        }
    };
    
    const canUndo = !isGameOver && turnHistory.length >= 2 && gameState.coins >= 20;
    
    const requestUndo = () => {
        if (canUndo) {
            playSound('select');
            setIsUndoModalOpen(true);
        } else {
            playSound('lose');
        }
    };

    const confirmUndo = useCallback(() => {
        if (canUndo && spendCoins(20)) {
            playSound('confirm');
            undoMove();
            setLastMove(null);
            setLastFlipped([]);
        } else {
            playSound('lose');
        }
        setIsUndoModalOpen(false);
    }, [canUndo, spendCoins, undoMove, playSound]);
    
    const handleMusicSelect = (musicUrl: string) => { playSound('select'); equipMusic(musicUrl); };
    
    const DecoratorComponent = theme.decoratorComponent;
    const VictoryComponent = activeVictoryEffect.component;
    const BoomComponent = activeBoomEffect.component;
    const botStats = gameState.botStats[bot.id] || { wins: 0, losses: 0, draws: 0 };
    
    return (
    <div
        style={theme.boardBgImage ? { backgroundImage: `url(${theme.boardBgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' } : {}}
        className={`${theme.boardBg} min-h-screen p-2 sm:p-4 flex flex-col items-center justify-center font-sans transition-colors duration-500 relative overflow-hidden`}
    >
        {DecoratorComponent && <DecoratorComponent />}
        <EffectStyles />
        <VictoryAndBoomStyles />

        <div className="w-full max-w-[85vmin] mx-auto relative z-10 flex flex-col justify-center">
            <header className="flex flex-col justify-center items-center w-full relative mb-4">
                <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-blue-400 text-shadow">
                    Reversi AI Arena
                </h1>
                <div className="relative flex items-center justify-center gap-4 mt-2">
                    <button onClick={() => { playSound('select'); setIsSettingsOpen(true); }} className="bg-slate-800/80 p-2 rounded-full hover:bg-slate-700 transition-colors" aria-label="Settings"><svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826 3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg></button>
                    <button
                        onClick={requestUndo}
                        disabled={!canUndo}
                        className="bg-slate-800/80 p-2 rounded-full enabled:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Undo Move"
                    >
                       <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8A5 5 0 0119 9a5.002 5.002 0 01-2.275 4.125M3 15v-3a9 9 0 0118 0v3" /></svg>
                    </button>
                    <button onClick={() => { playSound('select'); setEmojiPanelOpen(p => !p); }} className="bg-slate-800/80 p-2 rounded-full hover:bg-slate-700 transition-colors" aria-label="Emotes"><svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                    {isEmojiPanelOpen && (
                        <div className="absolute top-full mt-4 bg-slate-800/90 backdrop-blur-sm p-2 rounded-lg flex flex-wrap justify-center gap-2 animate-fade-in-down z-30" style={{width: '280px'}} onMouseLeave={() => setEmojiPanelOpen(false)}>
                           {ownedEmojis.map(e => <button key={e.id} onClick={() => showEmoji(e, true)} className="text-3xl w-12 h-12 flex items-center justify-center rounded-md hover:bg-slate-700/50 hover:scale-110 transition-all">{e.emoji}</button>)}
                        </div>
                    )}
                </div>
            </header>

            <main className="flex-grow flex flex-col justify-center relative">
                 {gameOverMessage && (
                    <div className="absolute top-28 left-1/2 -translate-x-1/2 w-max px-8 py-4 bg-slate-900/80 border border-slate-700 rounded-2xl shadow-lg z-30 pointer-events-none animate-fade-in-down-then-out">
                        <h2 className={`text-5xl font-black ${ gameOverMessage.includes('Win') ? 'text-green-400' : gameOverMessage.includes('Lose') ? 'text-red-500' : 'text-yellow-400' }`} style={{ textShadow: '0 0 15px currentColor' }}>
                            {gameOverMessage}
                        </h2>
                    </div>
                )}
                 {playerEmoji && <div className="absolute left-16 top-0 text-5xl animate-emote-gentle-fall z-30">{playerEmoji}</div>}
                 {aiEmoji && <div className="absolute right-16 top-0 text-5xl animate-emote-gentle-fall z-30">{aiEmoji}</div>}
                 <div className="flex justify-between items-end px-2 mb-[4px] -mt-px">
                    <PlayerInfo ref={playerAvatarRef} name={playerInfo.name} avatar={playerInfo.avatar.url} level={playerInfo.level} align="left" player="X" isCurrent={currentPlayer === playerMark} piece={piece} pieceCount={pieceCounts.X} />
                     <div className="text-center pb-1 text-shadow flex flex-col items-center">
                        <div className="flex items-center gap-4 text-sm font-bold">
                            <span className="text-green-400">Win {botStats.wins}</span>
                            <span className="text-slate-400">-</span>
                            <span className="text-red-400">Lose {botStats.losses}</span>
                        </div>
                        <div className="text-white font-mono text-xl tracking-wider mt-1">{formatTime(totalGameTime)}</div>
                    </div>
                    <PlayerInfo ref={botAvatarRef} name={bot.name} avatar={bot.avatar} level={bot.level} align="right" player="O" isCurrent={currentPlayer === aiMark} piece={piece} skillLevel={bot.skillLevel} pieceCount={pieceCounts.O} />
                </div>
                <div className="w-full mx-auto">
                    <SmoothTimerBar currentPlayer={currentPlayer} isPaused={isPaused} isGameOver={isGameOver} />
                    <div className="mt-px relative bg-black/40 backdrop-blur-lg rounded-xl p-2 border border-white/10 shadow-lg">
                        <GameBoard board={board} onCellClick={handleCellClick} piece={piece} theme={theme} lastMove={lastMove} effect={activeEffect} validMoves={validMoves} lastFlipped={lastFlipped} />
                    </div>
                </div>
            </main>
        </div>
        
        {showVictoryEffects && winnerPlayer && boomCoords && (
            <>
                <VictoryComponent />
                <BoomComponent winnerCoords={boomCoords?.winner} loserCoords={boomCoords?.loser} />
            </>
        )}

        <GameOverScreen show={showGameOverModal} winner={winner} timedOutPlayer={winner === 'timeout' ? currentPlayer : null} playerMark={playerMark} onReset={handleGameReset} onExit={onExit} playerLevel={playerInfo.level} playerXp={playerInfo.xp} finalScores={pieceCounts} />

        <Modal isOpen={isUndoModalOpen} onClose={() => setIsUndoModalOpen(false)} title="Undo Move">
            <div className='text-center'>
                <p className="text-slate-300 mb-6">Are you sure you want to undo your last move? This will cost <strong className='text-yellow-400'>20 💰</strong>.</p>
                <div className='flex justify-center gap-4'>
                    <button
                        onClick={() => { playSound('select'); setIsUndoModalOpen(false); }}
                        className="bg-slate-600 hover:bg-slate-500 font-bold py-2 px-6 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={confirmUndo}
                        className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition-colors animate-confirm-glow"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </Modal>

        <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="Settings">
             <div className="space-y-4 text-white">
                <div className="rounded-lg overflow-hidden border border-slate-700 divide-y divide-slate-700">
                    <div className="flex justify-between items-center px-4 py-3 hover:bg-slate-700/50 transition-colors">
                        <span className="font-semibold">Sound</span>
                        <div className="flex-grow flex items-center gap-4 mx-4">
                            <input type="range" min="0" max="1" step="0.01" value={gameState.soundVolume} onChange={(e) => setSoundVolume(Number(e.target.value))} disabled={!gameState.isSoundOn} className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer" />
                        </div>
                         <button onClick={() => { playSound('select'); toggleSound(); }} className={`font-bold w-12 text-center ${gameState.isSoundOn ? 'text-cyan-400' : 'text-slate-500'}`}>{gameState.isSoundOn ? 'ON' : 'OFF'}</button>
                    </div>
                     <div className="flex justify-between items-center px-4 py-3 hover:bg-slate-700/50 transition-colors">
                        <span className="font-semibold">Music</span>
                         <div className="flex-grow flex items-center gap-4 mx-4">
                            <input type="range" min="0" max="1" step="0.01" value={gameState.musicVolume} onChange={(e) => setMusicVolume(Number(e.target.value))} disabled={!gameState.isMusicOn} className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer" />
                        </div>
                        <button onClick={() => { playSound('select'); toggleMusic(); }} className={`font-bold w-12 text-center ${gameState.isMusicOn ? 'text-cyan-400' : 'text-slate-500'}`}>{gameState.isMusicOn ? 'ON' : 'OFF'}</button>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-slate-300 mb-2 px-1">Select Music</h3>
                    <div>
                        <select value={gameState.activeMusicUrl} onChange={(e) => handleMusicSelect(e.target.value)} className="w-full bg-slate-700 border border-slate-600 text-white px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500">
                            {MUSIC_TRACKS.map(track => (<option key={track.id} value={track.url}>{track.name}</option>))}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => { onOpenShop(); setIsSettingsOpen(false); }} className="w-full bg-purple-600 hover:bg-purple-500 font-bold py-3 rounded-lg transition-colors">Shop</button>
                    <button onClick={() => { onOpenInventory(); setIsSettingsOpen(false); }} className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold py-3 rounded-lg transition-colors">Inventory</button>
                </div>
                <button onClick={() => { playSound('select'); resign(); setIsSettingsOpen(false); }} className="w-full bg-red-600 hover:bg-red-500 font-bold py-3 rounded-lg transition-colors">Resign Game</button>
                <button onClick={() => { playSound('select'); setIsSettingsOpen(false); }} className="w-full bg-slate-600 hover:bg-slate-500 font-bold py-3 rounded-lg transition-colors">Close</button>
            </div>
        </Modal>

        <style>{`
            @keyframes confirm-glow { 50% { box-shadow: 0 0 15px rgba(74, 222, 128, 0.7); } }
            .animate-confirm-glow { animation: confirm-glow 1.5s ease-in-out infinite; }
            input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; background: #22d3ee; cursor: pointer; border-radius: 50%; }
            input[type="range"]::-moz-range-thumb { width: 16px; height: 16px; background: #22d3ee; cursor: pointer; border-radius: 50%; border: none; }
            input[type="range"]:disabled::-webkit-slider-thumb { background: #64748b; }
            input[type="range"]:disabled::-moz-range-thumb { background: #64748b; }
            @keyframes fade-in-down { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
            .animate-fade-in-down { animation: fade-in-down 0.2s ease-out forwards; }
            @keyframes emote-gentle-fall { 0% { transform: translateY(-10vh) scale(0.5); opacity: 0; } 20% { opacity: 1; } 60% { transform: translateY(35vh) scale(1); animation-timing-function: ease-out; } 95% { opacity: 1; } 100% { transform: translateY(33vh) scale(0.8); opacity: 0; } }
            .animate-emote-gentle-fall { animation: emote-gentle-fall 3s forwards; }
            @keyframes last-move-glow { 10% { filter: drop-shadow(0 0 10px rgba(255, 255, 100, 0.9)); } 55% { filter: drop-shadow(0 0 4px rgba(255, 255, 100, 0.6)); } 100% { filter: drop-shadow(0 0 10px rgba(255, 255, 100, 0.9)); } }
            .last-move-highlight { animation: last-move-glow 2s ease-in-out infinite; }
            @keyframes fade-in-down-then-out { 0% { transform: translateY(-50px) translateX(-50%) scale(0.8); opacity: 0; } 20% { transform: translateY(0) translateX(-50%) scale(1); opacity: 1; } 80% { transform: translateY(0) translateX(-50%) scale(1); opacity: 1; } 100% { transform: translateY(20px) translateX(-50%) scale(0.9); opacity: 0; } }
            .animate-fade-in-down-then-out { animation: fade-in-down-then-out 2s cubic-bezier(0.25, 1, 0.5, 1) forwards; }

            /* New Flip Animation Styles */
            @keyframes piece-glow-bright-and-flip {
                0% { 
                    transform: perspective(200px) rotateY(0deg); 
                    filter: brightness(1);
                }
                50% {
                    filter: brightness(2.5) drop-shadow(0 0 8px currentColor);
                }
                100% { 
                    transform: perspective(200px) rotateY(180deg);
                    filter: brightness(1);
                }
            }
            .piece-flipper {
                width: 100%; height: 100%; position: relative;
                transform-style: preserve-3d;
                transform: translateZ(0); /* Promotes to its own rendering layer to prevent artifacts */
            }
            .animate-flip-effect {
                animation: piece-glow-bright-and-flip 0.6s ease-in-out;
                animation-fill-mode: forwards;
            }
            .piece-flipper .front-face, .piece-flipper .back-face {
                position: absolute; width: 100%; height: 100%;
                -webkit-backface-visibility: hidden; /* Safari */
                backface-visibility: hidden;
            }
            .piece-flipper .back-face {
                transform: rotateY(180deg);
            }
        `}</style>
    </div>
  );
};

export default GameScreen;