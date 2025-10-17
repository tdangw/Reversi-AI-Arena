import React from 'react';
import type { GameTheme, PieceStyle, Cosmetic, BotProfile, Avatar, Emoji, PieceEffect, VictoryEffect, BoomEffect, MusicTrack } from './types';

// --- Game Settings ---
export const BOARD_SIZE = 8;
export const INITIAL_GAME_TIME = 600; // 10 minutes total for the game
export const TURN_TIME = 120; // 2 minutes per turn

// --- Rewards and Levels ---
export const COIN_REWARD = {
    win: 50,
    draw: 20,
    loss: 10,
};
export const XP_REWARD = {
    win: 30,
    draw: 10,
    loss: 5,
};
export const getXpForNextLevel = (level: number) => 100 + (level - 1) * 50;


// --- SVG Icon Components ---
const DefaultDisc: React.FC<{ className?: string, color: 'black' | 'white' }> = ({ className, color }) => (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="45" fill={color} />
        <circle cx="50" cy="50" r="45" stroke={color === 'black' ? '#334155' : '#475569'} strokeWidth="4" />
    </svg>
);

const YinYangDisc: React.FC<{ className?: string, color: 'black' | 'white' }> = ({ className, color }) => {
    const isBlack = color === 'black';
    const gradId = isBlack ? 'grad_black' : 'grad_white';
    const baseFill = `url(#${gradId})`;
    const pathFill = isBlack ? '#222' : '#ddd';
    const smallDotFill = isBlack ? '#444' : '#aaa';
    const largeDotFill = isBlack ? '#111' : '#fff';
    
    return (
        <svg className={className} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="grad_black" cx="50%" cy="50%" r="50%" fx="35%" fy="35%">
                    <stop offset="0%" style={{stopColor: '#4a4a4a'}} />
                    <stop offset="100%" style={{stopColor: '#000'}} />
                </radialGradient>
                 <radialGradient id="grad_white" cx="50%" cy="50%" r="50%" fx="65%" fy="65%">
                    <stop offset="0%" style={{stopColor: '#fff'}} />
                    <stop offset="100%" style={{stopColor: '#d1d1d1'}} />
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill={baseFill} />
            <path d="M 50 5 A 45 45 0 0 1 50 95" fill={pathFill} />
            <circle cx="50" cy="27.5" r="10" fill={smallDotFill} />
            <circle cx="50" cy="72.5" r="10" fill={largeDotFill} />
            <circle cx="50" cy="50" r="45" stroke="rgba(0,0,0,0.2)" strokeWidth="1" fill="none" />
        </svg>
    );
};

const TechDisc: React.FC<{ className?: string, color: 'black' | 'white' }> = ({ className, color }) => {
    const primary = color;
    const secondary = color === 'black' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
    return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill={primary} stroke={primary === 'black' ? '#334155' : '#475569'} strokeWidth="4" />
            <g stroke={secondary} strokeWidth="3" strokeLinecap="round">
                <path d="M 50 50 L 20 20 M 80 20 L 50 50 L 80 80 M 20 80 L 50 50" />
                <circle cx="50" cy="50" r="20" />
                <path d="M 50 30 L 50 15 M 50 70 L 50 85 M 70 50 L 85 50 M 30 50 L 15 50" />
            </g>
        </svg>
    );
};

const SpiralDisc: React.FC<{ className?: string, color: 'black' | 'white' }> = ({ className, color }) => {
    const primary = color;
    const secondary = color === 'black' ? 'white' : 'black';
    return (
        <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill={primary} stroke={primary === 'black' ? '#334155' : '#475569'} strokeWidth="4" />
            <path d="M 50,50 m 0,-40 a 40,40 0 1,1 0,80 a 30,30 0 1,1 0,-60 a 20,20 0 1,1 0,40 a 10,10 0 1,1 0,-20" stroke={secondary} strokeWidth="5" strokeLinecap="round" opacity="0.6"/>
        </svg>
    );
};

// --- Theme Decorators ---
const IceThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(25)].map((_, i) => (
                <div key={i} className="absolute text-cyan-200/50" style={{
                    top: '-10%',
                    left: `${-10 + Math.random() * 120}%`,
                    fontSize: `${0.8 + Math.random() * 1.2}rem`,
                    animationName: 'snowfall, sway',
                    animationDuration: `${10 + Math.random() * 10}s, ${4 + Math.random() * 4}s`,
                    animationDelay: `${Math.random() * 15}s, ${Math.random() * 4}s`,
                    animationTimingFunction: 'linear, ease-in-out',
                    animationIterationCount: 'infinite, infinite',
                    // @ts-ignore
                    '--sway-amount': `${(Math.random() - 0.5) * 80}px`,
                }}>
                    ❄
                </div>
            ))}
        </div>
        <style>{`
            @keyframes snowfall {
                from {
                    transform: translateY(0vh) rotate(0deg);
                    opacity: 1;
                }
                to {
                    transform: translateY(105vh) rotate(720deg);
                    opacity: 0;
                }
            }
             @keyframes sway {
                0%, 100% { margin-left: 0; }
                50% { margin-left: var(--sway-amount); }
            }
        `}</style>
    </>
));
const RetroThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20 animate-scanlines"></div>
         <style>{`
            @keyframes scanlines {
                0% { background-position: 0 0; }
                100% { background-position: 0 50px; }
            }
            .animate-scanlines {
                background: linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(24, 24, 27, 0.5) 50%, rgba(24, 24, 27, 0.5) 100%);
                background-size: 100% 4px;
                animation: scanlines 0.5s linear infinite;
            }
        `}</style>
    </>
));
const RubyThemeDecorator: React.FC = React.memo(() => (
     <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(15)].map((_,i) => (
                <div key={i} className="absolute text-pink-400/50" style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    fontSize: `${0.5 + Math.random() * 1}rem`,
                    animationName: 'glint, drift',
                    animationDelay: `${Math.random() * 8}s`,
                    animationDuration: `${4 + Math.random() * 4}s, ${4 + Math.random() * 4}s`,
                    animationTimingFunction: 'ease-in-out, linear',
                    animationIterationCount: 'infinite, infinite',
                }}>✦</div>
            ))}
        </div>
         <style>{`
            @keyframes glint {
                0%, 100% { transform: scale(0.8); opacity: 0; }
                50% { transform: scale(1.5); opacity: 1; }
                75% { transform: scale(1.2); opacity: 0.8; }
            }
            @keyframes drift {
                from { transform: translateY(0); }
                to { transform: translateY(-80px); opacity: 0; }
            }
        `}</style>
    </>
));
const AutumnThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(12)].map((_, i) => (
                <div key={i} className="absolute text-orange-400/50" style={{
                    top: '-10%',
                    left: `${-10 + Math.random() * 120}%`,
                    fontSize: `${1 + Math.random() * 1.5}rem`,
                    animationName: 'fall, sway',
                    animationDuration: `${7 + Math.random() * 8}s, ${4 + Math.random() * 5}s`,
                    animationDelay: `${Math.random() * 10}s, ${Math.random() * 5}s`,
                    animationTimingFunction: 'linear, ease-in-out',
                    animationIterationCount: 'infinite, infinite',
                    // @ts-ignore
                    '--sway-amount': `${(Math.random() - 0.5) * 150}px`,
                }}>
                    {Math.random() > 0.5 ? '🍁' : '🍂'}
                </div>
            ))}
        </div>
        <style>{`
            @keyframes fall {
                to {
                    transform: translateY(105vh) rotate(720deg);
                    opacity: 0;
                }
            }
            @keyframes sway {
                0%, 100% { margin-left: 0px; }
                50% { margin-left: var(--sway-amount); }
            }
        `}</style>
    </>
));
const SpringThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(15)].map((_, i) => (
                <div key={i} className="absolute text-pink-200/60" style={{
                    top: '-10%',
                    left: `${-10 + Math.random() * 120}%`,
                    fontSize: `${0.8 + Math.random() * 1.2}rem`,
                    animationName: 'fall, sway',
                    animationDuration: `${8 + Math.random() * 7}s, ${5 + Math.random() * 5}s`,
                    animationDelay: `${Math.random() * 12}s, ${Math.random() * 5}s`,
                    animationTimingFunction: 'linear, ease-in-out',
                    animationIterationCount: 'infinite, infinite',
                    // @ts-ignore
                    '--sway-amount': `${(Math.random() - 0.5) * 120}px`,
                }}>
                    🌸
                </div>
            ))}
        </div>
        <style>{`
            @keyframes fall {
                to { transform: translateY(105vh) rotate(720deg); opacity: 0; }
            }
            @keyframes sway {
                0%, 100% { margin-left: 0; }
                50% { margin-left: var(--sway-amount); }
            }
        `}</style>
    </>
));

const SummerThemeDecorator: React.FC = React.memo(() => (
    <>
        {/* Sun */}
        <div className="absolute -top-24 -right-24 w-96 h-96 pointer-events-none z-0">
            <div className="absolute inset-0 bg-yellow-300 rounded-full blur-3xl animate-pulse-slow opacity-10"></div>
            <div className="absolute inset-10 bg-yellow-200 rounded-full blur-2xl animate-pulse-slow opacity-20"></div>
        </div>
        
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* God Rays */}
            {[...Array(3)].map((_, i) => (
                <div key={i} className="absolute h-[150%] w-[150%]" style={{
                    top: '-25%', right: '-25%',
                    background: 'linear-gradient(225deg, rgba(253, 224, 71, 0.08), rgba(253, 224, 71, 0))',
                    transformOrigin: 'top right',
                    animation: `god-ray-pulse 8s ease-in-out infinite ${i * 2.5}s`,
                }}></div>
            ))}
             {/* Rain Shower */}
            {[...Array(30)].map((_, i) => (
                <div key={i} className="absolute w-0.5 h-12 bg-gradient-to-b from-cyan-200/0 to-cyan-200/30" style={{
                    top: '-20%', left: `${Math.random() * 100}%`,
                    animation: `rain-fall ${0.5 + Math.random() * 0.5}s linear infinite`,
                    animationDelay: `${Math.random() * 5}s`
                }}></div>
            ))}
        </div>
        <style>{`
            @keyframes pulse-slow { 50% { opacity: 0.4; transform: scale(1.05); } }
            .animate-pulse-slow { animation: pulse-slow 10s ease-in-out infinite; }
            @keyframes god-ray-pulse {
                0%, 100% { opacity: 0; transform: rotate(15deg); }
                50% { opacity: 0.6; transform: rotate(20deg); }
            }
            @keyframes rain-fall {
                from { transform: translateY(0vh); }
                to { transform: translateY(120vh); }
            }
        `}</style>
    </>
));

const WinterThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(40)].map((_, i) => (
                <div key={i} className="absolute text-blue-200/60" style={{
                    top: '-10%',
                    left: `${-10 + Math.random() * 120}%`,
                    fontSize: `${0.6 + Math.random() * 1.0}rem`,
                    animationName: 'snowfall, sway',
                    animationDuration: `${8 + Math.random() * 8}s, ${3 + Math.random() * 4}s`,
                    animationDelay: `${Math.random() * 12}s, ${Math.random() * 4}s`,
                    animationTimingFunction: 'linear, ease-in-out',
                    animationIterationCount: 'infinite, infinite',
                    // @ts-ignore
                    '--sway-amount': `${(Math.random() - 0.5) * 120}px`,
                }}>
                    {Math.random() > 0.3 ? '❄' : '•'}
                </div>
            ))}
        </div>
        <style>{`
            @keyframes snowfall {
                from {
                    transform: translateY(0vh) rotate(0deg);
                    opacity: 1;
                }
                to {
                    transform: translateY(105vh) rotate(360deg);
                    opacity: 0;
                }
            }
             @keyframes sway {
                0%, 100% { margin-left: 0; }
                50% { margin-left: var(--sway-amount); }
            }
        `}</style>
    </>
));

const SpaceThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Twinkling Stars */}
            {[...Array(60)].map((_, i) => (
                <div key={`star-${i}`} className="absolute w-0.5 h-0.5 bg-white rounded-full animate-twinkle" style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 10}s`,
                    animationDuration: `${2 + Math.random() * 3}s`,
                    opacity: Math.random() * 0.5 + 0.2,
                }}/>
            ))}
             {/* Shooting Stars */}
            {[...Array(3)].map((_, i) => (
                 <div key={`shooting-star-${i}`} className="absolute h-0.5 w-24 bg-gradient-to-l from-white/50 to-transparent animate-shooting-star" style={{
                    top: `${Math.random() * 60 - 10}%`,
                    left: `${Math.random() * 60 + 50}%`,
                    animationDelay: `${3 + Math.random() * 12}s`,
                    animationDuration: `${1.5 + Math.random() * 1}s`,
                 }} />
            ))}
        </div>
        <style>{`
            @keyframes twinkle {
                0%, 100% { opacity: 0.2; transform: scale(0.8); }
                50% { opacity: 1; transform: scale(1.2); filter: drop-shadow(0 0 3px white); }
            }
            .animate-twinkle { animation: twinkle ease-in-out infinite; }

            @keyframes shooting-star {
                from {
                    transform: rotate(135deg) translateX(0);
                    opacity: 1;
                }
                to {
                    transform: rotate(135deg) translateX(150vmin);
                    opacity: 0;
                }
            }
            .animate-shooting-star { animation: shooting-star linear infinite; }
        `}</style>
    </>
));

const FireThemeDecorator: React.FC = React.memo(() => (
    <>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-orange-900/40 to-transparent pointer-events-none z-0 animate-pulse-slow"></div>
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(25)].map((_, i) => (
                <div key={i} className="absolute rounded-full" style={{
                    bottom: '-5%',
                    left: `${Math.random() * 100}%`,
                    width: `${2 + Math.random() * 3}px`,
                    height: `${2 + Math.random() * 3}px`,
                    backgroundColor: `rgba(251, 146, 60, ${0.5 + Math.random() * 0.5})`, // orange-400
                    boxShadow: '0 0 6px 3px #f97316, 0 0 12px 6px #ef4444', // orange-500, red-500
                    animationName: 'emberRise, emberWobble',
                    animationDuration: `${4 + Math.random() * 6}s, ${3 + Math.random() * 3}s`,
                    animationDelay: `${Math.random() * 8}s, ${Math.random() * 3}s`,
                    animationTimingFunction: 'linear, ease-in-out',
                    animationIterationCount: 'infinite, infinite',
                    // @ts-ignore
                    '--wobble-amount': `${(Math.random() - 0.5) * 80}px`,
                }}>
                </div>
            ))}
        </div>
        <style>{`
            @keyframes emberRise {
                from {
                    transform: translateY(0) scale(1);
                    opacity: 1;
                }
                to {
                    transform: translateY(-105vh) scale(0.5);
                    opacity: 0;
                }
            }
             @keyframes emberWobble {
                0%, 100% { margin-left: 0; }
                50% { margin-left: var(--wobble-amount); }
            }
            @keyframes pulse-slow { 
                50% { opacity: 0.6; } 
            }
            .animate-pulse-slow { animation: pulse-slow 6s ease-in-out infinite; }
        `}</style>
    </>
));

// --- Game Themes ---
export const DEFAULT_THEME: GameTheme = { id: 'theme_default', name: 'Default', boardBg: 'bg-slate-900', cellBg: 'bg-green-800/50', gridColor: 'border-green-900/80', nameColor: 'text-white' };

export const THEMES: GameTheme[] = [
    { id: 'theme_ice', name: 'Ice', boardBg: 'bg-[#0c1a3e]', boardBgImage: 'assets/themes/ice.png', cellBg: 'bg-transparent', gridColor: 'border-cyan-400/50', nameColor: 'text-cyan-100', decoratorComponent: IceThemeDecorator },
    { id: 'theme_retro', name: 'Retro', boardBg: 'bg-[#281e36]', boardBgImage: 'assets/themes/retro.png', cellBg: 'bg-transparent', gridColor: 'border-yellow-400/50', nameColor: 'text-yellow-100', decoratorComponent: RetroThemeDecorator },
    { id: 'theme_ruby', name: 'Ruby', boardBg: 'bg-[#3b0f2d]', boardBgImage: 'assets/themes/ruby.png', cellBg: 'bg-transparent', gridColor: 'border-pink-400/50', nameColor: 'text-pink-100', decoratorComponent: RubyThemeDecorator },
    { id: 'theme_autumn', name: 'Autumn', boardBg: 'bg-[#4a2525]', boardBgImage: 'assets/themes/autumn.png', cellBg: 'bg-transparent', gridColor: 'border-orange-400/50', nameColor: 'text-orange-100', decoratorComponent: AutumnThemeDecorator },
    { id: 'theme_spring', name: 'Spring', boardBg: 'bg-[#4d7c5a]', boardBgImage: 'assets/themes/spring.png', cellBg: 'bg-transparent', gridColor: 'border-pink-200/60', nameColor: 'text-pink-50', decoratorComponent: SpringThemeDecorator },
    { id: 'theme_summer', name: 'Summer', boardBg: 'bg-[#005f73]', boardBgImage: 'assets/themes/summer.png', cellBg: 'bg-transparent', gridColor: 'border-yellow-200/50', nameColor: 'text-yellow-50', decoratorComponent: SummerThemeDecorator },
    { id: 'theme_winter', name: 'Winter', boardBg: 'bg-[#1a2b4a]', boardBgImage: 'assets/themes/winter.png', cellBg: 'bg-transparent', gridColor: 'border-blue-200/50', nameColor: 'text-blue-100', decoratorComponent: WinterThemeDecorator },
    { id: 'theme_space', name: 'Space', boardBg: 'bg-[#0c0a1f]', boardBgImage: 'assets/themes/space.png', cellBg: 'bg-transparent', gridColor: 'border-purple-400/50', nameColor: 'text-purple-200', decoratorComponent: SpaceThemeDecorator },
    { id: 'theme_fire', name: 'Fire', boardBg: 'bg-[#2d0d0d]', boardBgImage: 'assets/themes/fire.png', cellBg: 'bg-transparent', gridColor: 'border-orange-500/50', nameColor: 'text-yellow-200', decoratorComponent: FireThemeDecorator },
];

// --- Piece Styles ---
export const DEFAULT_PIECE: PieceStyle = { id: 'piece_default', name: 'Default Disc', component: DefaultDisc };
export const PIECE_STYLES: PieceStyle[] = [
    { id: 'piece_yinyang', name: 'Yin Yang', component: YinYangDisc },
    { id: 'piece_tech', name: 'Tech Circuit', component: TechDisc },
    { id: 'piece_spiral', name: 'Hypno Spiral', component: SpiralDisc },
];

// --- Avatars ---
export const DEFAULT_AVATAR: Avatar = { id: 'avatar_default', name: 'Guest', url: 'assets/avatars/avatar_1.png' };
export const AVATARS: Avatar[] = [
    { id: 'avatar_2', name: 'Rebel', url: 'assets/avatars/avatar_2.png' },
    { id: 'avatar_3', name: 'Scholar', url: 'assets/avatars/avatar_3.png' },
    { id: 'avatar_4', name: 'Ninja', url: 'assets/avatars/avatar_4.png' },
    { id: 'avatar_5', name: 'Knight', url: 'assets/avatars/avatar_5.png' },
];

// --- Emojis ---
export const EMOJIS: Emoji[] = [
    { id: 'emoji_wave', name: 'Wave', emoji: '👋' },
    { id: 'emoji_cool', name: 'Cool', emoji: '😎' },
    { id: 'emoji_laugh', name: 'Laugh', emoji: '😂' },
    { id: 'emoji_wow', name: 'Wow', emoji: '😮' },
    { id: 'emoji_think', name: 'Thinking', emoji: '🤔' },
    { id: 'emoji_gg', name: 'Good Game', emoji: '🤝' },
    { id: 'emoji_thumbs_up', name: 'Thumbs Up', emoji: '👍' },
    { id: 'emoji_clap', name: 'Clapping', emoji: '👏' },
    { id: 'emoji_fire', name: 'Fire', emoji: '🔥' },
    { id: 'emoji_mind_blown', name: 'Mind Blown', emoji: '🤯' },
    { id: 'emoji_cry', name: 'Crying', emoji: '😭' },
    { id: 'emoji_angry', name: 'Angry', emoji: '😠' },
    { id: 'emoji_sleep', name: 'Sleeping', emoji: '😴' },
    { id: 'emoji_facepalm', name: 'Facepalm', emoji: '🤦' },
    { id: 'emoji_shrug', name: 'Shrug', emoji: '🤷' },
    { id: 'emoji_heart', name: 'Heart', emoji: '❤️' },
    { id: 'emoji_rocket', name: 'Rocket', emoji: '🚀' },
    { id: 'emoji_star_struck', name: 'Star-Struck', emoji: '🤩' },
    { id: 'emoji_wink', name: 'Wink', emoji: '😉' },
    { id: 'emoji_eyes', name: 'Eyes', emoji: '👀' },
    { id: 'emoji_pray', name: 'Pray', emoji: '🙏' },
    { id: 'emoji_celebrate', name: 'Celebrate', emoji: '🎉' },
    { id: 'emoji_sad', name: 'Sad', emoji: '😢' },
    { id: 'emoji_zany', name: 'Zany', emoji: '🤪' },
    { id: 'emoji_skull', name: 'Skull', emoji: '💀' },
    { id: 'emoji_clown', name: 'Clown', emoji: '🤡' },
    { id: 'emoji_fleur', name: 'Fleur-de-lis', emoji: '⚜️' },
    { id: 'emoji_dragon', name: 'Dragon', emoji: '🐉' },
    { id: 'emoji_robot', name: 'Robot', emoji: '🤖' },
    { id: 'emoji_tophat', name: 'Top Hat', emoji: '🎩' },
];


// --- Piece Placement Effects ---
const EffectComponent: React.FC<{className?: string}> = ({className}) => ( <div className={className}><div /></div> );

// Previews
const DropPreview: React.FC = () => (<svg viewBox="0 0 100 100"><path d="M50 10 L50 70 M30 50 L50 70 L70 50" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="50" cy="80" r="10" fill="currentColor" /></svg>);
const RotatePreview: React.FC = () => (<svg viewBox="0 0 100 100"><path d="M 50,50 m -35,0 a 35,35 0 1,0 70,0 a 35,35 0 1,0 -70,0" stroke="currentColor" strokeWidth="6" fill="none" strokeDasharray="150 220" strokeDashoffset="0"></path><path d="M80 50 L65 40 M80 50 L65 60" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" /></svg>);
const FlashPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-yellow-300"><path d="M50 10 L55 45 L90 50 L55 55 L50 90 L45 55 L10 50 L45 45 Z" fill="currentColor" /></svg>);
const PhasePreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-purple-400"><circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="4" fill="none" /><circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="4 8" /></svg>);
const RipplePreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-cyan-400"><circle cx="50" cy="50" r="10" stroke="currentColor" strokeWidth="4" fill="none"><animate attributeName="r" from="10" to="40" dur="1s" repeatCount="indefinite" begin="0s"/><animate attributeName="opacity" from="1" to="0" dur="1s" repeatCount="indefinite" begin="0s"/></circle></svg>);

const getEffectStyles = () => `
  /* Universal Glow for all effects */
  @keyframes piece-glow {
    0%, 100% { filter: drop-shadow(0 0 2px transparent); }
    50% { filter: drop-shadow(0 0 12px currentColor) drop-shadow(0 0 5px currentColor) brightness(1.2); }
  }

  /* Drop: Piece falls from above and lands with a bounce. */
  @keyframes piece-drop-fall {
    0% { transform: translateY(-200%); opacity: 0; }
    80% { transform: translateY(0); opacity: 1; }
    90% { transform: translateY(-10%); }
    100% { transform: translateY(0); }
  }
  .animate-effect_drop { animation: piece-drop-fall 0.4s cubic-bezier(0.5, 0, 0.25, 1.5) forwards; }

  /* Rotate: Spins 360 degrees. */
  @keyframes piece-rotate-spin {
    from { transform: rotate(-360deg) scale(0.5); opacity: 0; }
    to { transform: rotate(0deg) scale(1); opacity: 1; }
  }
  .animate-effect_rotate { animation: piece-rotate-spin 0.35s ease-out forwards; }

  /* Flash: An elegant, bright golden flash that bursts outwards */
  @keyframes piece-flash-burst {
    0% { transform: scale(0); opacity: 0.8; }
    100% { transform: scale(1.8); opacity: 0; }
  }
   @keyframes piece-flash-self {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); filter: brightness(3); }
  }
  .animate-effect_flash { animation: piece-flash-self 0.3s ease-in-out forwards; }
  .animate-effect_flash::after {
    content: '';
    position: absolute;
    inset: -20%;
    border-radius: 99px;
    background: radial-gradient(circle, currentColor 0%, transparent 70%);
    opacity: 0;
    transform: scale(0);
    animation: piece-flash-burst 0.35s ease-out forwards;
  }

  /* Phase: Holographic activation rings, no longer obscures piece */
  @keyframes piece-phase-fade-in {
    from { opacity: 0; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes piece-phase-rings {
    from { transform: scale(0.5); opacity: 1; }
    to { transform: scale(1.5); opacity: 0; }
  }
  .animate-effect_phase { animation: piece-phase-fade-in 0.4s ease-out forwards; }
  .animate-effect_phase::before, .animate-effect_phase::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid currentColor;
    border-radius: 99px;
    opacity: 0;
    transform: scale(0.5);
    animation: piece-phase-rings 0.45s ease-out forwards;
  }
  .animate-effect_phase::after { animation-delay: 0.1s; }

  /* Ripple: Expanding shockwave */
  @keyframes piece-ripple {
    from { transform: scale(0); opacity: 0.7; }
    to { transform: scale(3); opacity: 0; }
  }
  .animate-effect_ripple { animation: piece-glow 0.5s ease-out forwards; }
  .animate-effect_ripple::before {
    content: ''; position: absolute; inset: 0; border-radius: 99px;
    border: 3px solid currentColor;
    animation: piece-ripple 0.4s ease-out forwards;
  }
`;

export const EffectStyles: React.FC = () => (<style>{getEffectStyles()}</style>);


export const DEFAULT_EFFECT: PieceEffect = { id: 'effect_flash', name: 'Flash', component: EffectComponent, previewComponent: FlashPreview };

export const PIECE_EFFECTS: PieceEffect[] = [
    { id: 'effect_rotate', name: 'Rotate', component: EffectComponent, previewComponent: RotatePreview },
    { id: 'effect_drop', name: 'Drop', component: EffectComponent, previewComponent: DropPreview },
    { id: 'effect_phase', name: 'Phase', component: EffectComponent, previewComponent: PhasePreview },
    { id: 'effect_ripple', name: 'Ripple', component: EffectComponent, previewComponent: RipplePreview },
];

// --- VICTORY & BOOM EFFECTS ---

// Victory Previews
const DefaultVictoryPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-yellow-300"><path d="M50 10 L55 45 L90 50 L55 55 L50 90 L45 55 L10 50 L45 45 Z" fill="currentColor" /><path d="M20 20 L30 30 M70 30 L80 20 M70 70 L80 80 M20 80 L30 70" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>);
const ConfettiPreview: React.FC = () => (<svg viewBox="0 0 100 100"><g transform="translate(15 15) scale(0.7)"><rect x="10" y="20" width="15" height="8" fill="#34D399" transform="rotate(-30 17.5 24)" /><rect x="50" y="15" width="15" height="8" fill="#F472B6" transform="rotate(20 57.5 19)" /><rect x="70" y="60" width="15" height="8" fill="#60A5FA" transform="rotate(-10 77.5 64)" /><rect x="25" y="70" width="15" height="8" fill="#FBBF24" transform="rotate(40 32.5 74)" /></g></svg>);
const FireworksPreview: React.FC = () => (<svg viewBox="0 0 100 100"><g strokeWidth="4" strokeLinecap="round"><path d="M50 50 L50 30" stroke="#F472B6" /><path d="M50 50 L70 50" stroke="#60A5FA" /><path d="M50 50 L30 50" stroke="#34D399" /><path d="M50 50 L50 70" stroke="#FBBF24" /></g></svg>);
const StarlightPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-yellow-300"><path d="M50 10 L55 45 L90 50 L55 55 L50 90 L45 55 L10 50 L45 45 Z" fill="none" stroke="currentColor" strokeWidth="4" /><text x="25" y="30" fontSize="30">✨</text><text x="75" y="75" fontSize="30">✨</text></svg>);
const AscensionPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-yellow-300"><g stroke="currentColor" strokeWidth="6" strokeLinecap="round"><path d="M30 70 L30 30 M20 40 L30 30 L40 40" /><path d="M70 70 L70 30 M60 40 L70 30 L80 40" /></g></svg>);

// Boom Previews
const HeartBoomPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-pink-500"><path d="M10 50 L 90 50 M80 40 L90 50 L80 60" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><text x="50" y="55" textAnchor="middle" fontSize="30">❤️</text></svg>);
const RocketBoomPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-orange-500"><path d="M10 50 L 90 50 M80 40 L90 50 L80 60" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><text x="50" y="55" textAnchor="middle" fontSize="30">🚀</text></svg>);
const MagicMissilePreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-purple-500"><path d="M20 50 C 40 30, 60 70, 80 50" stroke="currentColor" strokeWidth="6" fill="none" /><circle cx="15" cy="50" r="8" fill="currentColor" /></svg>);
const GhostBoomPreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-slate-300"><path d="M10 50 L 90 50 M80 40 L90 50 L80 60" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><text x="50" y="55" textAnchor="middle" fontSize="30">👻</text></svg>);
const VoidCollapsePreview: React.FC = () => (<svg viewBox="0 0 100 100" className="text-purple-400"><circle cx="50" cy="50" r="25" fill="black" /><path d="M 50,50 m -15,0 a 15,15 0 1,0 30,0 a 15,15 0 1,0 -30,0" stroke="currentColor" strokeWidth="4" fill="none" transform="rotate(45 50 50)" strokeDasharray="10 10" /></svg>);


// Victory Components
const DefaultVictoryEffect: React.FC = () => (<div className="absolute inset-0 pointer-events-none z-10">{Array(30).fill(0).map((_, i) => (<div key={i} className="absolute w-2 h-2 bg-yellow-300 rounded-full animate-particle" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 2}s` }} />))}</div>);
const ConfettiEffect: React.FC = () => (<div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">{[...Array(50)].map((_, i) => (<div key={i} className="absolute h-4 animate-confetti" style={{ width: '8px', left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 0.2}s`, animationDuration: `${2 + Math.random() * 2}s`, backgroundColor: ['#34D399', '#F472B6', '#60A5FA', '#FBBF24'][i % 4]}}></div>))}</div>);
const FireworksEffect: React.FC = () => {
    const colors = ['#F472B6', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#FDE047'];
    // 5 distinct waves of fireworks, more centrally located
    const bursts = [
        { delay: 0.2, scale: 1.0, left: '45%', top: '40%' },
        { delay: 0.7, scale: 0.8, left: '65%', top: '50%' },
        { delay: 1.2, scale: 1.2, left: '35%', top: '30%' },
        { delay: 1.6, scale: 0.9, left: '55%', top: '60%' },
        { delay: 2.0, scale: 1.1, left: '40%', top: '55%' },
    ];
    return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
            {bursts.map((burst, i) => (
                <div key={i} className="absolute animate-firework-container" style={{
                    left: burst.left,
                    top: burst.top,
                    transform: `scale(${burst.scale})`,
                    animationDelay: `${burst.delay}s`,
                }}>
                    {[...Array(35)].map((_, p_i) => {
                        const angle = Math.random() * 360;
                        const distance = 60 + Math.random() * 70;
                        return (
                            <div key={p_i} className="absolute w-2 h-2 rounded-full animate-firework-particle" style={{
                                backgroundColor: colors[p_i % colors.length],
                                // @ts-ignore
                                '--angle': `${angle}deg`,
                                '--distance': `${distance}px`,
                                '--duration': `${0.9 + Math.random() * 0.5}s`,
                            }} />
                        )
                    })}
                </div>
            ))}
        </div>
    );
};
const StarlightEffect: React.FC = () => (<div className="absolute inset-0 pointer-events-none z-10">{Array(25).fill(0).map((_, i) => (<div key={i} className="animate-starlight" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 2}s`, transform: `scale(${0.5 + Math.random() * 0.5})` }}>✨</div>))}</div>);
const AscensionEffect: React.FC = () => (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {[...Array(15)].map((_, i) => (
            <div key={i} className="absolute bottom-0 w-2 animate-ascension-beam" style={{
                left: `${5 + Math.random() * 90}%`,
                animationDelay: `${Math.random() * 2.5}s`,
                animationDuration: `${2.5 + Math.random() * 2}s`,
            }} />
        ))}
    </div>
);

// Boom Components
const getCoords = (rect?: DOMRect) => rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : { x: 0, y: 0 };
const HeartBoomEffect: React.FC<{ winnerCoords?: DOMRect, loserCoords?: DOMRect }> = ({ winnerCoords, loserCoords }) => {
  const start = getCoords(winnerCoords);
  const end = getCoords(loserCoords);
  if (!winnerCoords || !loserCoords) return null;
  return <div className="fixed inset-0 pointer-events-none z-50"><div className="absolute text-5xl animate-boom-travel-vanish" style={{'--start-x': `${start.x}px`, '--start-y': `${start.y}px`, '--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}>❤️</div><div className="animate-boom-impact" style={{'--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}></div></div>;
}
const RocketBoomEffect: React.FC<{ winnerCoords?: DOMRect, loserCoords?: DOMRect }> = ({ winnerCoords, loserCoords }) => {
  const start = getCoords(winnerCoords);
  const end = getCoords(loserCoords);
  if (!winnerCoords || !loserCoords) return null;
  return <div className="fixed inset-0 pointer-events-none z-50"><div className="absolute text-5xl animate-boom-travel-vanish" style={{'--start-x': `${start.x}px`, '--start-y': `${start.y}px`, '--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}>🚀</div><div className="animate-boom-impact" style={{'--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}></div></div>;
}
const MagicMissileEffect: React.FC<{ winnerCoords?: DOMRect, loserCoords?: DOMRect }> = ({ winnerCoords, loserCoords }) => {
  const start = getCoords(winnerCoords);
  const end = getCoords(loserCoords);
  if (!winnerCoords || !loserCoords) return null;
  return <div className="fixed inset-0 pointer-events-none z-50"><div className="absolute w-8 h-8 rounded-full bg-purple-500 animate-boom-travel-vanish" style={{'--start-x': `${start.x}px`, '--start-y': `${start.y}px`, '--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}></div><div className="animate-boom-impact" style={{'--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}></div></div>
}
const GhostBoomEffect: React.FC<{ winnerCoords?: DOMRect, loserCoords?: DOMRect }> = ({ winnerCoords, loserCoords }) => {
  const start = getCoords(winnerCoords);
  const end = getCoords(loserCoords);
  if (!winnerCoords || !loserCoords) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <div className="absolute text-5xl animate-boom-travel-vanish" style={{'--start-x': `${start.x}px`, '--start-y': `${start.y}px`, '--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}>👻</div>
      <div className="animate-boom-ghost-wail" style={{'--end-x': `${end.x}px`, '--end-y': `${end.y}px`} as React.CSSProperties}>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute text-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ transform: `rotate(${i * 45}deg) translateY(-50px)`}}>👻</div>
        ))}
      </div>
    </div>
  );
}
const VoidCollapseBoomEffect: React.FC<{ winnerCoords?: DOMRect, loserCoords?: DOMRect }> = ({ winnerCoords, loserCoords }) => {
  const start = getCoords(winnerCoords);
  const end = getCoords(loserCoords);
  if (!winnerCoords || !loserCoords) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <div
        className="absolute w-8 h-8 rounded-full bg-black border-2 border-purple-500 animate-boom-void-travel"
        style={{
          '--start-x': `${start.x}px`,
          '--start-y': `${start.y}px`,
          '--end-x': `${end.x}px`,
          '--end-y': `${end.y}px`,
        } as React.CSSProperties}
      />
      <div
        className="w-48 h-48 animate-boom-void-impact-container"
        style={{
          '--end-x': `${end.x}px`,
          '--end-y': `${end.y}px`,
        } as React.CSSProperties}
      >
        <div className="absolute inset-0 animate-boom-void-black-hole"></div>
        <div className="absolute inset-0 animate-boom-void-particles">
          {[...Array(12)].map((_, i) => (
              <div key={i} className="absolute w-1 h-8 bg-purple-400 animate-boom-void-particle" style={{ '--i': i } as React.CSSProperties}/>
          ))}
        </div>
      </div>
    </div>
  );
};


// Styles for Victory and Boom effects
const getVictoryAndBoomStyles = () => `
  /* Victory: Default Particle Burst */
  @keyframes particle { 0% { transform: scale(1) translateY(0); opacity: 1; } 100% { transform: scale(0) translateY(-100px); opacity: 0; } }
  .animate-particle { animation: particle 2s ease-out forwards; }
  /* Victory: Confetti */
  @keyframes confetti-fall { from { transform: translateY(-20vh) rotate(0deg); } to { transform: translateY(100vh) rotate(1080deg); } }
  .animate-confetti { animation: confetti-fall linear infinite; }
  /* Victory: Starlight */
  @keyframes starlight-twinkle { 0%, 100% { transform: scale(0.5); opacity: 0.5; } 50% { transform: scale(1.2); opacity: 1; filter: drop-shadow(0 0 5px currentColor); } }
  .animate-starlight { position: absolute; color: #fef08a; font-size: 1.5rem; animation: starlight-twinkle 2s ease-in-out infinite; }
  
  /* Victory: Fireworks */
  @keyframes firework-burst {
    0% { transform: rotate(var(--angle)) translateY(0) scale(1.5); opacity: 1; }
    100% { transform: rotate(var(--angle)) translateY(var(--distance)) scale(0); opacity: 0; }
  }
  .animate-firework-particle {
    animation: firework-burst var(--duration) cubic-bezier(0.2, 0.8, 0.7, 1) forwards;
    filter: drop-shadow(0 0 4px currentColor);
  }
  .animate-firework-container { opacity: 0; animation: firework-fade-in 0.1s linear forwards; animation-delay: inherit; }
  @keyframes firework-fade-in { to { opacity: 1; } }

  /* Victory: Ascension */
  @keyframes light-beam-rise {
    from { transform: translateY(0) scaleY(1); opacity: 0; }
    20% { opacity: 0.7; }
    80% { opacity: 0.7; }
    to { transform: translateY(-100vh) scaleY(3); opacity: 0; }
  }
  .animate-ascension-beam {
    height: 30vh;
    background: linear-gradient(to top, rgba(253, 224, 71, 0), rgba(253, 224, 71, 0.6), rgba(253, 224, 71, 0));
    filter: drop-shadow(0 0 6px #fde047);
    animation: light-beam-rise ease-in forwards;
  }

  /* Boom: Projectile Travel & Vanish (FIXED: Centered and vanishes on impact) */
  @keyframes boom-travel-vanish {
    0% { transform: translate(var(--start-x), var(--start-y)) translate(-50%, -50%) scale(0.5); opacity: 0; }
    10% { transform: translate(var(--start-x), var(--start-y)) translate(-50%, -50%) scale(1); opacity: 1; }
    89% { transform: translate(var(--end-x), var(--end-y)) translate(-50%, -50%) scale(1); opacity: 1; }
    100% { transform: translate(var(--end-x), var(--end-y)) translate(-50%, -50%) scale(1.5); opacity: 0; }
  }
  .animate-boom-travel-vanish {
    position: fixed; top: 0; left: 0;
    animation: boom-travel-vanish 1s ease-in-out forwards;
  }
  
  /* Boom: Impact flash at destination */
  @keyframes boom-impact-flash { 
      0% { transform: translate(-50%,-50%) scale(0); opacity: 1; filter: brightness(1.5); } 
      50% { filter: brightness(2.5); }
      100% { transform: translate(-50%,-50%) scale(3); opacity: 0; filter: brightness(1); } 
  }
  .animate-boom-impact {
    position: fixed;
    left: var(--end-x); top: var(--end-y);
    width: 100px; height: 100px; border-radius: 99px;
    background: radial-gradient(circle, white 0%, #FFD700 40%, #FF8C00 70%, transparent 85%);
    transform: translate(-50%, -50%);
    opacity: 0;
    animation: boom-impact-flash 0.4s ease-out forwards;
    animation-delay: 0.85s; /* Delay until travel is almost complete */
  }

  /* Boom: Ghostly Wail Impact */
  @keyframes boom-ghost-wail-anim {
      from { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 1; }
      to { transform: translate(-50%, -50%) scale(1) rotate(360deg); opacity: 0; }
  }
  .animate-boom-ghost-wail {
      position: fixed;
      left: var(--end-x); top: var(--end-y);
      width: 150px; height: 150px;
      transform: translate(-50%, -50%) scale(0);
      opacity: 0;
      animation: boom-ghost-wail-anim 0.8s ease-out forwards;
      animation-delay: 0.85s;
  }

  /* Boom: Void Collapse */
  @keyframes boom-void-travel-anim {
      0% { transform: translate(var(--start-x), var(--start-y)) translate(-50%, -50%) scale(0.5); opacity: 0; }
      10% { transform: translate(var(--start-x), var(--start-y)) translate(-50%, -50%) scale(1); opacity: 1; }
      89% { transform: translate(var(--end-x), var(--end-y)) translate(-50%, -50%) scale(1); opacity: 1; }
      100% { transform: translate(var(--end-x), var(--end-y)) translate(-50%, -50%) scale(0.5); opacity: 0; }
  }
  .animate-boom-void-travel {
      position: fixed; top: 0; left: 0;
      filter: drop-shadow(0 0 8px #a855f7);
      animation: boom-void-travel-anim 1s ease-in-out forwards;
  }
  .animate-boom-void-impact-container {
      position: fixed;
      top: var(--end-y);
      left: var(--end-x);
      transform: translate(-50%, -50%);
      opacity: 0;
      animation: firework-fade-in 0.1s linear forwards;
      animation-delay: 0.85s;
  }
  @keyframes boom-void-black-hole-anim {
    0% { transform: translate(-50%, -50%) scale(0); opacity: 0.5; }
    30% { transform: translate(-50%, -50%) scale(0.6); opacity: 1; }
    100% { transform: translate(-50%, -50%) scale(0.5) rotate(90deg); opacity: 1; }
  }
  .animate-boom-void-black-hole {
    position: absolute; top: 50%; left: 50%;
    width: 100%; height: 100%;
    transform-origin: center;
    transform: translate(-50%, -50%) scale(0);
    background: radial-gradient(circle, #2d0b45 10%, black 60%);
    border-radius: 50%;
    filter: blur(8px);
    animation: boom-void-black-hole-anim 0.8s ease-out forwards;
  }
  @keyframes boom-void-particles-rotate {
      from { transform: scale(1.5) rotate(0deg); }
      to { transform: scale(1.5) rotate(-360deg); }
  }
  .animate-boom-void-particles {
      transform-origin: center;
      animation: boom-void-particles-rotate 0.8s ease-in forwards;
  }
  @keyframes boom-void-particle-suck {
      from { transform: rotate(calc(var(--i) * 30deg)) translateY(0) scaleY(1); opacity: 1; }
      to { transform: rotate(calc(var(--i) * 30deg)) translateY(-70px) scaleY(0.2); opacity: 0; }
  }
  .animate-boom-void-particle {
      top: 50%; left: 50%;
      transform-origin: center bottom;
      animation: boom-void-particle-suck 0.5s ease-in forwards;
  }
`;
export const VictoryAndBoomStyles: React.FC = () => (<style>{getVictoryAndBoomStyles()}</style>);


// Define and export Victory/Boom effects
export const DEFAULT_VICTORY_EFFECT: VictoryEffect = { id: 'victory_default', name: 'Glimmer', component: DefaultVictoryEffect, previewComponent: DefaultVictoryPreview };
export const VICTORY_EFFECTS: VictoryEffect[] = [
    { id: 'victory_confetti', name: 'Confetti', component: ConfettiEffect, previewComponent: ConfettiPreview },
    { id: 'victory_fireworks', name: 'Fireworks', component: FireworksEffect, previewComponent: FireworksPreview },
    { id: 'victory_starlight', name: 'Starlight', component: StarlightEffect, previewComponent: StarlightPreview },
    { id: 'victory_ascension', name: 'Ascension', component: AscensionEffect, previewComponent: AscensionPreview },
];

export const DEFAULT_BOOM_EFFECT: BoomEffect = { id: 'boom_heart', name: 'Heart', component: HeartBoomEffect, previewComponent: HeartBoomPreview };
export const BOOM_EFFECTS: BoomEffect[] = [
    { id: 'boom_rocket', name: 'Rocket Barrage', component: RocketBoomEffect, previewComponent: RocketBoomPreview },
    { id: 'boom_missile', name: 'Magic Missile', component: MagicMissileEffect, previewComponent: MagicMissilePreview },
    { id: 'boom_ghost', name: 'Ghostly Wail', component: GhostBoomEffect, previewComponent: GhostBoomPreview },
    { id: 'boom_void_collapse', name: 'Void Collapse', component: VoidCollapseBoomEffect, previewComponent: VoidCollapsePreview },
];

// --- AI Bot Profiles ---
export const BOTS: BotProfile[] = [
    { id: 'bot_easy', name: 'Flipper', avatar: 'assets/avatars/bot_1.png', level: 1, skillLevel: 'easy', description: 'Một chú cánh cụt thân thiện, chỉ tập trung vào việc lật được nhiều quân nhất trong mỗi lượt.' },
    { id: 'bot_medium', name: 'Strategist', avatar: 'assets/avatars/bot_2.png', level: 5, skillLevel: 'medium', description: 'Một kỳ thủ bình tĩnh, hiểu rõ tầm quan trọng của việc kiểm soát các cạnh bàn cờ.' },
    { id: 'bot_hard', name: 'Kael the Corner-King', avatar: 'assets/avatars/bot_3.png', level: 10, skillLevel: 'hard', description: 'Một hacker trẻ, lạnh lùng, luôn tìm cách chiếm các góc và sẽ trừng phạt mọi sai lầm của bạn.' },
];

// --- Music Tracks ---
export const MUSIC_TRACKS: MusicTrack[] = [
    { id: 'music_default', name: 'Celestial', url: 'assets/sounds/music.mp3' },
    { id: 'music_chill', name: 'Chillhop', url: 'assets/sounds/music_1.mp3' },
    { id: 'music_action', name: 'Action', url: 'assets/sounds/music_2.mp3' },
    { id: 'music_synth', name: 'Synthwave', url: 'assets/sounds/music_3.mp3' },
];

// --- All Cosmetics for the Shop ---
export const ALL_COSMETICS: Cosmetic[] = [
  // Themes
  { id: DEFAULT_THEME.id, name: DEFAULT_THEME.name, type: 'theme', price: 0, item: DEFAULT_THEME },
  ...THEMES.map(item => ({ id: item.id, name: item.name, type: 'theme' as const, price: 500, item })),
  // Avatars
  { id: DEFAULT_AVATAR.id, name: DEFAULT_AVATAR.name, type: 'avatar', price: 0, item: DEFAULT_AVATAR },
  ...AVATARS.map(item => ({ id: item.id, name: item.name, type: 'avatar' as const, price: 300, item })),
  // Pieces (Skins)
  { id: DEFAULT_PIECE.id, name: DEFAULT_PIECE.name, type: 'piece', price: 0, item: DEFAULT_PIECE },
  ...PIECE_STYLES.map(item => ({ id: item.id, name: item.name, type: 'piece' as const, price: 250, item })),
  // Effects
  { id: DEFAULT_EFFECT.id, name: DEFAULT_EFFECT.name, type: 'effect', price: 0, item: DEFAULT_EFFECT },
  ...PIECE_EFFECTS.map(item => ({ id: item.id, name: item.name, type: 'effect' as const, price: 400, item })),
  // Victory Effects
  { id: DEFAULT_VICTORY_EFFECT.id, name: DEFAULT_VICTORY_EFFECT.name, type: 'victory', price: 0, item: DEFAULT_VICTORY_EFFECT },
  ...VICTORY_EFFECTS.filter(v => v.id !== 'victory_ascension').map(item => ({ id: item.id, name: item.name, type: 'victory' as const, price: 750, item })),
  { id: 'victory_ascension', name: 'Ascension', type: 'victory', price: 900, item: VICTORY_EFFECTS.find(v => v.id === 'victory_ascension')! },
  // Boom Effects
  { id: DEFAULT_BOOM_EFFECT.id, name: DEFAULT_BOOM_EFFECT.name, type: 'boom', price: 0, item: DEFAULT_BOOM_EFFECT },
  ...BOOM_EFFECTS.filter(b => b.id !== 'boom_void_collapse').map(item => ({ id: item.id, name: item.name, type: 'boom' as const, price: 1000, item })),
  { id: 'boom_void_collapse', name: 'Void Collapse', type: 'boom', price: 1200, item: BOOM_EFFECTS.find(b => b.id === 'boom_void_collapse')! },
  // Emojis
  ...EMOJIS.map((item) => ({ id: item.id, name: item.name, type: 'emoji' as const, price: (item.id === 'emoji_wave' || item.id === 'emoji_think') ? 0 : 50, item })),
];