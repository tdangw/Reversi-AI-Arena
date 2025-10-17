import type { BoardState, Player, CellState } from '../types';
import { BOARD_SIZE } from '../constants';

// Represents all 8 directions for checking lines of pieces.
const DIRS = [ { r: -1, c: -1 }, { r: -1, c: 0 }, { r: -1, c: 1 }, { r: 0, c: -1 }, { r: 0, c: 1 }, { r: 1, c: -1 }, { r: 1, c: 0 }, { r: 1, c: 1 } ];

// --- Reversi-specific helper functions ---

/**
 * Calculates all valid moves for a given player.
 * This is a core utility used by both the game logic and the AI.
 */
const getValidMovesForPlayer = (board: BoardState, player: Player): { row: number; col: number }[] => {
    const validMoves: { row: number; col: number }[] = [];
    const opponent = player === 'X' ? 'O' : 'X';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] !== null) continue;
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
                        break;
                    } else {
                        break;
                    }
                    lineLength++;
                }
                if (validMoves[validMoves.length - 1]?.row === r && validMoves[validMoves.length - 1]?.col === c) break;
            }
        }
    }
    return validMoves;
};


// --- Minimax & Advanced Evaluation AI Logic for Reversi ---

/**
 * A positional weight matrix that assigns a strategic value to each square on the board.
 * - Corners (120 points) are the most valuable as they are stable and cannot be flipped.
 * - Edges (20 points) are also valuable.
 * - Squares adjacent to corners (-20, -40) are dangerous because they can give the opponent access to the corner.
 */
const POSITIONAL_WEIGHTS = [
    [120, -20, 20, 5, 5, 20, -20, 120],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [120, -20, 20, 5, 5, 20, -20, 120],
];

/**
 * The evaluation function for the AI. It calculates a score for a given board state from the perspective of a player.
 * The score is based on two main factors:
 * 1. Positional Score: Sum of the weights from the `POSITIONAL_WEIGHTS` matrix for each piece.
 * 2. Mobility: The number of available moves for the player versus the opponent. Having more moves is advantageous.
 */
const scorePositionReversi = (board: BoardState, player: Player): number => {
    const opponent = player === 'X' ? 'O' : 'X';
    let playerScore = 0;
    let opponentScore = 0;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === player) {
                playerScore += POSITIONAL_WEIGHTS[r][c];
            } else if (board[r][c] === opponent) {
                opponentScore += POSITIONAL_WEIGHTS[r][c];
            }
        }
    }
    
    const playerMoves = getValidMovesForPlayer(board, player).length;
    const opponentMoves = getValidMovesForPlayer(board, opponent).length;
    const mobilityScore = 10 * (playerMoves - opponentMoves);
    
    return (playerScore - opponentScore) + mobilityScore;
};

// Checks if the current board state is a terminal node (i.e., the game is over).
const isTerminalNode = (board: BoardState): boolean => {
    const playerMoves = getValidMovesForPlayer(board, 'X');
    const opponentMoves = getValidMovesForPlayer(board, 'O');
    return playerMoves.length === 0 && opponentMoves.length === 0;
}

/**
 * A synchronous implementation of the Minimax algorithm with Alpha-Beta Pruning.
 * It explores the game tree to a certain depth to find the best possible move.
 * - `alpha`: The best score found so far for the maximizing player.
 * - `beta`: The best score found so far for the minimizing player.
 * Pruning occurs when `beta <= alpha`, which means a branch can be ignored.
 */
const minimaxSync = (board: BoardState, depth: number, alpha: number, beta: number, maximizingPlayer: boolean, aiPlayer: Player): { score: number; move?: { row: number; col: number } } => {
    if (depth === 0 || isTerminalNode(board)) {
        return { score: scorePositionReversi(board, aiPlayer) };
    }

    const currentPlayer = maximizingPlayer ? aiPlayer : (aiPlayer === 'X' ? 'O' : 'X');
    const possibleMoves = getValidMovesForPlayer(board, currentPlayer);

    if (possibleMoves.length === 0) {
        // If a player has no moves, their turn is passed.
        return minimaxSync(board, depth -1, alpha, beta, !maximizingPlayer, aiPlayer);
    }
    
    let bestMove = possibleMoves[0];

    if (maximizingPlayer) {
        let maxEval = -Infinity;
        for (const move of possibleMoves) {
            const newBoard = board.map(r => [...r]);
            newBoard[move.row][move.col] = currentPlayer;
            const result = minimaxSync(newBoard, depth - 1, alpha, beta, false, aiPlayer);
            if (result.score > maxEval) {
                maxEval = result.score;
                bestMove = move;
            }
            alpha = Math.max(alpha, result.score);
            if (beta <= alpha) break; // Pruning
        }
        return { score: maxEval, move: bestMove };
    } else { // Minimizing player
        let minEval = Infinity;
        for (const move of possibleMoves) {
            const newBoard = board.map(r => [...r]);
            newBoard[move.row][move.col] = currentPlayer;
            const result = minimaxSync(newBoard, depth - 1, alpha, beta, true, aiPlayer);
            if (result.score < minEval) {
                minEval = result.score;
                bestMove = move;
            }
            beta = Math.min(beta, result.score);
            if (beta <= alpha) break; // Pruning
        }
        return { score: minEval, move: bestMove };
    }
}

const findBestMoveWithMinimax = (board: BoardState, aiPlayer: Player, depth: number): { row: number; col: number } => {
    const possibleMoves = getValidMovesForPlayer(board, aiPlayer);
    if(possibleMoves.length === 0) return {row: -1, col: -1};
    if(possibleMoves.length === 1) return possibleMoves[0];

    const { move } = minimaxSync(board, depth, -Infinity, Infinity, true, aiPlayer);
    
    if (move && board[move.row]?.[move.col] === null) {
        return move;
    }
    
    // Fallback if minimax fails, though it shouldn't.
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
};


/**
 * An asynchronous, non-blocking version of Minimax for the 'hard' AI.
 * This prevents the UI from freezing during deep calculations by occasionally yielding
 * to the browser's event loop using `setTimeout(resolve, 0)`.
 */
const minimaxAsync = async (board: BoardState, depth: number, alpha: number, beta: number, maximizingPlayer: boolean, aiPlayer: Player, nodeCounter: { count: number }): Promise<{ score: number; move?: { row: number; col: number } }> => {
     if (depth === 0 || isTerminalNode(board)) {
        return { score: scorePositionReversi(board, aiPlayer) };
    }

    const currentPlayer = maximizingPlayer ? aiPlayer : (aiPlayer === 'X' ? 'O' : 'X');
    const possibleMoves = getValidMovesForPlayer(board, currentPlayer);

    if (possibleMoves.length === 0) {
        return minimaxAsync(board, depth -1, alpha, beta, !maximizingPlayer, aiPlayer, nodeCounter);
    }

    let bestMove = possibleMoves[0];

    if (maximizingPlayer) {
        let maxEval = -Infinity;
        for (const move of possibleMoves) {
            nodeCounter.count++;
            if (nodeCounter.count % 50 === 0) await new Promise(resolve => setTimeout(resolve, 0)); // Yield
            const newBoard = board.map(r => [...r]);
            newBoard[move.row][move.col] = currentPlayer;
            const result = await minimaxAsync(newBoard, depth - 1, alpha, beta, false, aiPlayer, nodeCounter);
            if (result.score > maxEval) {
                maxEval = result.score;
                bestMove = move;
            }
            alpha = Math.max(alpha, result.score);
            if (beta <= alpha) break;
        }
        return { score: maxEval, move: bestMove };
    } else { // Minimizing player
        let minEval = Infinity;
        for (const move of possibleMoves) {
            nodeCounter.count++;
            if (nodeCounter.count % 50 === 0) await new Promise(resolve => setTimeout(resolve, 0)); // Yield
            const newBoard = board.map(r => [...r]);
            newBoard[move.row][move.col] = currentPlayer;
            const result = await minimaxAsync(newBoard, depth - 1, alpha, beta, true, aiPlayer, nodeCounter);
            if (result.score < minEval) {
                minEval = result.score;
                bestMove = move;
            }
            beta = Math.min(beta, result.score);
            if (beta <= alpha) break;
        }
        return { score: minEval, move: bestMove };
    }
};

const findBestMoveWithMinimaxAsync = async (board: BoardState, aiPlayer: Player, depth: number): Promise<{ row: number; col: number }> => {
    const possibleMoves = getValidMovesForPlayer(board, aiPlayer);
    if(possibleMoves.length === 0) return {row: -1, col: -1};
    if(possibleMoves.length === 1) return possibleMoves[0];
    
    const { move } = await minimaxAsync(board, depth, -Infinity, Infinity, true, aiPlayer, { count: 0 });
    
    if (move && board[move.row]?.[move.col] === null) {
        return move;
    }
    
    return possibleMoves[0]; // Fallback
};

/**
 * Main entry point for the AI service.
 * It selects the appropriate AI logic and depth based on the provided skill level.
 */
export const getAIMove = async (
    board: BoardState, 
    aiPlayer: Player, 
    skillLevel: 'easy' | 'medium' | 'hard'
): Promise<{ row: number; col: number }> => {
    
    let depth: number;
    switch(skillLevel) {
        case 'easy': depth = 1; break;
        case 'medium': depth = 2; break;
        case 'hard': depth = 3; break;
        default: depth = 1;
    }
    
    if (skillLevel === 'hard') {
        // Use the non-blocking async version for the hard AI to prevent UI freezes.
        return findBestMoveWithMinimaxAsync(board, aiPlayer, depth);
    }

    // For easy/medium, use the faster synchronous version with an artificial delay to simulate thinking.
    const artificialDelay = skillLevel === 'easy' 
        ? 400 + Math.random() * 300
        : 800 + Math.random() * 500;
    
    return new Promise(resolve => {
        setTimeout(() => {
            const move = findBestMoveWithMinimax(board, aiPlayer, depth);
            resolve(move);
        }, artificialDelay);
    });
};