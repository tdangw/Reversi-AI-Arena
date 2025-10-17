import { useCallback, useRef, useEffect } from 'react';
import { useGameState } from '../context/GameStateContext';

// Defines the set of available sound effects in the game.
// To add a new sound, add its name here and map it to a file below.
export type SoundEffect = 
  | 'flip' 
  | 'win' 
  | 'lose' 
  | 'announce_win' 
  | 'announce_lose'
  | 'boom' 
  | 'select' 
  | 'confirm' 
  | 'summary';

// Maps each sound effect to its corresponding audio file path.
// The file names here must exactly match the files placed in /public/assets/sounds/.
const soundFiles: Record<SoundEffect, string> = {
    flip: 'assets/sounds/flip.mp3',
    win: 'assets/sounds/win.mp3',
    lose: 'assets/sounds/lose.mp3',
    announce_win: 'assets/sounds/announce_win.mp3',
    announce_lose: 'assets/sounds/announce_lose.mp3',
    boom: 'assets/sounds/boom.mp3',
    select: 'assets/sounds/select.mp3',
    confirm: 'assets/sounds/confirm.mp3',
    summary: 'assets/sounds/summary.mp3',
};

// A simple in-memory cache to avoid re-creating Audio objects for the same sound.
const audioCache = new Map<string, HTMLAudioElement>();

const getAudio = (src: string, loop = false): HTMLAudioElement => {
    if (audioCache.has(src)) {
        return audioCache.get(src)!;
    }
    const audio = new Audio(src);
    audio.loop = loop;
    audioCache.set(src, audio);
    return audio;
};

/**
 * A helper function to gracefully handle promise rejections from audio.play().
 * This prevents crashes and logs helpful messages for common, benign errors
 * like playback interruption or autoplay restrictions.
 */
const handlePlayPromise = (promise: Promise<void> | undefined, soundName: string, soundPath: string) => {
    if (promise !== undefined) {
        promise.catch((e: DOMException) => {
            if (e.name === 'AbortError') {
                // This error is normal when sounds are played in quick succession or a tab is changed.
                console.log(`Sound play for ${soundName} was interrupted. This is normal behavior.`);
            } else if (e.name === 'NotAllowedError') {
                // This occurs if music tries to play before any user interaction.
                console.warn(`Music playback was prevented. It will start after the first user action.`);
            } else if (e.name === 'NotSupportedError') {
                 // This occurs if the audio file is missing.
                 console.warn(`Audio file for "${soundName}" not found. Please add it to: ${soundPath}. See README.md.`);
            } else {
                console.error(`Sound play failed for ${soundName}:`, e);
            }
        });
    }
};

/**
 * A custom hook to manage all sound and music playback in the application.
 * It respects user settings for volume and on/off states.
 */
export const useSound = () => {
    const { gameState } = useGameState();
    const musicPlayerRef = useRef<HTMLAudioElement | null>(null);

    const playSound = useCallback((sound: SoundEffect) => {
        if (gameState.isSoundOn) {
            try {
                const audio = getAudio(soundFiles[sound]);
                audio.currentTime = 0;
                
                // Lower volume for frequent UI sounds to be less intrusive.
                const baseVolume = (sound === 'flip' || sound === 'select') ? 0.7 : 1.0;
                audio.volume = gameState.soundVolume * baseVolume;

                const promise = audio.play();
                handlePlayPromise(promise, sound, soundFiles[sound]);
            } catch (error) {
                console.error(`Could not play sound ${sound}:`, error);
            }
        }
    }, [gameState.isSoundOn, gameState.soundVolume]);

    const playMusic = useCallback(() => {
        if (gameState.isMusicOn) {
            try {
                const currentTrackUrl = new URL(gameState.activeMusicUrl, window.location.origin).href;
                if (!musicPlayerRef.current || musicPlayerRef.current.src !== currentTrackUrl) {
                     if (musicPlayerRef.current) {
                        musicPlayerRef.current.pause();
                    }
                    musicPlayerRef.current = getAudio(gameState.activeMusicUrl, true);
                }
                musicPlayerRef.current.volume = gameState.musicVolume;
                const promise = musicPlayerRef.current.play();
                handlePlayPromise(promise, 'music', gameState.activeMusicUrl);
            } catch (error) {
                console.error("Could not play music:", error)
            }
        }
    }, [gameState.isMusicOn, gameState.activeMusicUrl, gameState.musicVolume]);

    const stopMusic = useCallback(() => {
        if (musicPlayerRef.current) {
            musicPlayerRef.current.pause();
            musicPlayerRef.current.currentTime = 0;
        }
    }, []);

    // Effect to handle live volume changes from settings.
    useEffect(() => {
        if (musicPlayerRef.current) {
            musicPlayerRef.current.volume = gameState.musicVolume;
        }
    }, [gameState.musicVolume]);

    // Effect to stop music immediately if toggled off.
    useEffect(() => {
        if (!gameState.isMusicOn) {
            stopMusic();
        }
    }, [gameState.isMusicOn, stopMusic]);

    // Effect to pause/resume music when the browser tab's visibility changes.
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                musicPlayerRef.current?.pause();
            } else {
                if(gameState.isMusicOn) {
                    playMusic();
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [playMusic, gameState.isMusicOn]);

    return { playSound, playMusic, stopMusic };
};