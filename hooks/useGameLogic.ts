import { useState, useCallback, useEffect, useRef } from 'react';
import type { BoardState, Player } from '../types';
import { BOARD_SIZE, INITIAL_GAME_TIME, TURN_TIME } from '../constants';

// Key for storing the in-progress game state in localStorage.
const IN_PROGRESS_GAME_KEY = 'reversiGameState_inProgress';

type TurnHistory = { board: BoardState; currentPlayer: Player };

/**
 * Creates the initial 8x8 Reversi board with the four starting pieces in the center.
 * 'X' represents Black (first player), 'O' represents White.
 */
const createInitialBoard = (): BoardState => {
    const board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    const center1 = BOARD_SIZE / 2 - 1;
    const center2 = BOARD_SIZE / 2;
    board[center1][center1] = 'O'; // White
    board[center1][center2] = 'X'; // Black
    board[center2][center1] = 'X'; // Black
    board[center2][center2] = 'O'; // White
    return board;
};

// Represents all 8 directions from a cell (horizontal, vertical, diagonal).
const DIRS = [
    { r: -1, c: -1 }, { r: -1, c: 0 }, { r: -1, c: 1 },
    { r: 0, c: -1 },                 { r: 0, c: 1 },
    { r: 1, c: -1 }, { r: 1, c: 0 }, { r: 1, c: 1 },
];

/**
 * Calculates all valid moves for a given player on the current board.
 * A move is valid if placing a piece on an empty square outflanks at least one opponent piece.
 */
const getValidMovesForPlayer = (board: BoardState, player: Player): { row: number; col: number }[] => {
    const validMoves: { row: number; col: number }[] = [];
    const opponent = player === 'X' ? 'O' : 'X';

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] !== null) continue; // Must be an empty square

            for (const dir of DIRS) {
                let hasOpponentInBetween = false;
                let lineLength = 1;
                while (true) {
                    const nextR = r + dir.r * lineLength;
                    const nextC = c + dir.c * lineLength;

                    if (nextR < 0 || nextR >= BOARD_SIZE || nextC < 0 || nextC >= BOARD_SIZE) break;
                    
                    const nextCell = board[nextR][nextC];
                    if (nextCell === opponent) {
                        hasOpponentInBetween = true;
                    } else if (nextCell === player && hasOpponentInBetween) {
                        validMoves.push({ row: r, col: c });
                        // Found a valid direction, no need to check other directions for this square
                        break; 
                    } else {
                        break;
                    }
                    lineLength++;
                }
                if (validMoves[validMoves.length - 1]?.row === r && validMoves[validMoves.length-1]?.col === c) break;
            }
        }
    }
    return validMoves;
};

/**
 * Determines which opponent pieces would be flipped if a player makes a given move.
 * It checks all 8 directions from the move's location.
 */
const getFlippedPieces = (board: BoardState, move: { row: number, col: number }, player: Player): { row: number; col: number }[] => {
    const opponent = player === 'X' ? 'O' : 'X';
    const piecesToFlip: { row: number; col: number }[] = [];

    for (const dir of DIRS) {
        const lineToFlip: { row: number, col: number }[] = [];
        let lineLength = 1;

        while (true) {
            const nextR = move.row + dir.r * lineLength;
            const nextC = move.col + dir.c * lineLength;

            if (nextR < 0 || nextR >= BOARD_SIZE || nextC < 0 || nextC >= BOARD_SIZE) break;

            const nextCell = board[nextR][nextC];
            if (nextCell === opponent) {
                lineToFlip.push({ row: nextR, col: nextC });
            } else if (nextCell === player) {
                piecesToFlip.push(...lineToFlip);
                break;
            } else { // Empty or out of bounds
                break;
            }
            lineLength++;
        }
    }
    return piecesToFlip;
};

/**
 * Loads a saved in-progress game from localStorage, if one exists and is valid.
 * Otherwise, returns the default initial state for a new game.
 */
const loadInitialState = () => {
  try {
    const savedState = localStorage.getItem(IN_PROGRESS_GAME_KEY);
    if (savedState) {
      const { board, currentPlayer, totalGameTime, gameId, turnHistory } = JSON.parse(savedState);
      if (board && Array.isArray(board) && currentPlayer && typeof totalGameTime === 'number') {
        if (board.length === BOARD_SIZE && board[0]?.length === BOARD_SIZE) {
          return { board, currentPlayer, totalGameTime, gameId: gameId || null, turnHistory: turnHistory || [] };
        }
      }
    }
  } catch (error) {
    console.error("Failed to load game state from localStorage", error);
    localStorage.removeItem(IN_PROGRESS_GAME_KEY);
  }
  return {
    board: createInitialBoard(),
    currentPlayer: 'X' as Player,
    totalGameTime: INITIAL_GAME_TIME,
    gameId: null,
    turnHistory: [],
  };
};

/**
 * A comprehensive custom hook that manages all core game logic for Reversi.
 * @param playerMark The piece ('X' or 'O') that the human player is using.
 * @param isPaused A boolean to control pausing/resuming game timers.
 */
export const useGameLogic = (playerMark: Player = 'X', isPaused: boolean = false) => {
    // Loads initial state from localStorage or creates a new game.
    const [initialState] = useState(loadInitialState);
    
    // --- Core Game State ---
    const [board, setBoard] = useState<BoardState>(initialState.board);
    const [currentPlayer, setCurrentPlayer] = useState<Player | null>(initialState.currentPlayer);
    const [winner, setWinner] = useState<Player | null | 'draw' | 'timeout'>(null);
    const [isGameOver, setIsGameOver] = useState<boolean>(false);
    const [totalGameTime, setTotalGameTime] = useState(initialState.totalGameTime);
    const [gameId, setGameId] = useState<string | null>(initialState.gameId);
    const [turnHistory, setTurnHistory] = useState<TurnHistory[]>(initialState.turnHistory);
    
    // Refs to hold timer IDs for easy clearing.
    const turnTimerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const totalGameTimerIdRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // --- Effects for State Management ---

    // Effect to save the game state to localStorage whenever it changes.
     useEffect(() => {
        if (!isGameOver && currentPlayer) {
            try {
                const gameState = { board, currentPlayer, totalGameTime, gameId, turnHistory };
                localStorage.setItem(IN_PROGRESS_GAME_KEY, JSON.stringify(gameState));
            } catch (error) {
                console.error("Failed to save game state:", error);
            }
        } else {
            // Clean up localStorage when the game is over.
            localStorage.removeItem(IN_PROGRESS_GAME_KEY);
        }
    }, [board, currentPlayer, totalGameTime, isGameOver, gameId, turnHistory]);
    
    // Effect to manage all game timers (turn timer and total game timer).
    useEffect(() => {
        const stopTimers = () => {
            if (turnTimerIdRef.current) clearTimeout(turnTimerIdRef.current);
            if (totalGameTimerIdRef.current) clearInterval(totalGameTimerIdRef.current);
            turnTimerIdRef.current = null;
            totalGameTimerIdRef.current = null;
        };
        
        const startTurnTimer = () => {
            if (turnTimerIdRef.current) clearTimeout(turnTimerIdRef.current);
            turnTimerIdRef.current = setTimeout(() => {
                stopTimers();
                setWinner('timeout');
                setIsGameOver(true);
            }, TURN_TIME * 1000);
        };

        if (isGameOver || !currentPlayer || isPaused) {
            stopTimers();
            return;
        }
        
        startTurnTimer();
        totalGameTimerIdRef.current = setInterval(() => {
            setTotalGameTime(prev => {
                 if (prev <= 1) {
                    stopTimers();
                    setWinner('draw'); 
                    setIsGameOver(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        
        return () => stopTimers();
    }, [isGameOver, currentPlayer, isPaused]);

    // --- Core Game Functions ---

    /**
     * Checks if the game has ended by determining if any valid moves are left for either player.
     * If no moves are left, it calculates the winner based on piece count.
     */
    const checkGameOver = useCallback((currentBoard: BoardState) => {
        const playerMoves = getValidMovesForPlayer(currentBoard, 'X');
        const opponentMoves = getValidMovesForPlayer(currentBoard, 'O');
        if (playerMoves.length === 0 && opponentMoves.length === 0) {
            let xCount = 0;
            let oCount = 0;
            currentBoard.forEach(row => row.forEach(cell => {
                if (cell === 'X') xCount++;
                if (cell === 'O') oCount++;
            }));
            if (xCount > oCount) setWinner('X');
            else if (oCount > xCount) setWinner('O');
            else setWinner('draw');
            setIsGameOver(true);
            return true;
        }
        return false;
    }, []);

    /**
     * The main function to execute a player's move.
     * Validates the move, updates the board, flips pieces, and switches to the next player.
     * Returns an array of flipped piece coordinates for animation purposes.
     */
    const makeMove = useCallback((row: number, col: number): { row: number; col: number }[] | undefined => {
        if (!currentPlayer || board[row][col] || isGameOver) return;
        
        const validMoves = getValidMovesForPlayer(board, currentPlayer);
        if (!validMoves.some(m => m.row === row && m.col === col)) return;

        // Save current state to history for undo functionality.
        setTurnHistory(prev => [...prev, { board, currentPlayer }]);

        const newBoard = board.map(r => [...r]);
        newBoard[row][col] = currentPlayer;

        const flipped = getFlippedPieces(newBoard, {row, col}, currentPlayer);
        flipped.forEach(p => { newBoard[p.row][p.col] = currentPlayer; });

        setBoard(newBoard);

        if (checkGameOver(newBoard)) {
            return flipped;
        }

        // Determine the next player and check if they have any moves.
        const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
        const nextPlayerHasMoves = getValidMovesForPlayer(newBoard, nextPlayer).length > 0;
        
        if (nextPlayerHasMoves) {
            // If the next player can move, switch turns.
            setCurrentPlayer(nextPlayer);
        } else {
            // If the next player cannot move, their turn is skipped. The current player
            // gets to move again if they have valid moves. If not, the game ends,
            // which is handled by the checkGameOver logic.
            const currentPlayerHasMoves = getValidMovesForPlayer(newBoard, currentPlayer).length > 0;
            if(!currentPlayerHasMoves) {
                // This case should be caught by checkGameOver, but serves as a fallback.
                setIsGameOver(true);
            }
        }
        return flipped;
    }, [board, currentPlayer, isGameOver, checkGameOver]);
    
    /**
     * Reverts the game state by two turns (one player move, one AI response).
     */
    const undoMove = useCallback(() => {
        if (turnHistory.length < 2 || isGameOver) return;

        // The state before the player's last move.
        const prevState = turnHistory[turnHistory.length - 2];
        setBoard(prevState.board);
        setCurrentPlayer(prevState.currentPlayer);
        setTurnHistory(prev => prev.slice(0, -2));

        // If undoing the last move revives the game, reset winner status.
        setWinner(null);
        setIsGameOver(false);
    }, [turnHistory, isGameOver]);
    
    /**
     * Resets the entire game state for a new match.
     */
    const resetGameForRematch = useCallback((firstPlayer: Player) => {
        setBoard(createInitialBoard());
        setWinner(null);
        setIsGameOver(false);
        setTotalGameTime(INITIAL_GAME_TIME);
        setCurrentPlayer(firstPlayer);
        setGameId(null);
        setTurnHistory([]);
    }, []);
    
    /**
     * Initializes a new game session with a unique ID.
     */
    const beginGame = useCallback((firstPlayer: Player) => {
        setCurrentPlayer(firstPlayer);
        setGameId(`game_${Date.now()}`);
    }, []);

    /**
     * Allows the current player to resign the game.
     */
    const resign = () => {
        if (!currentPlayer || isGameOver) return;
        setWinner(currentPlayer === playerMark ? 'O' : 'X');
        setIsGameOver(true);
    };

    return {
        board,
        currentPlayer,
        winner,
        isGameOver,
        makeMove,
        resetGameForRematch,
        beginGame,
        totalGameTime,
        resign,
        gameId,
        getValidMoves: (player: Player) => getValidMovesForPlayer(board, player),
        turnHistory,
        undoMove,
    };
};