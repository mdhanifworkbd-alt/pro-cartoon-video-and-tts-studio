import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { generateMultiVoiceAudio, TTSCharacter, TTSDialogueLine, adaptDialogue, detectEmotionFromDialogue, generateScriptFromConcept, GeneratedScript, generateStoryboard, formatBengaliVerbs } from './services/geminiService';

// --- SVG Icon Components ---

const MagicWandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M10 3.5a1.5 1.5 0 0 1 3 0V4a1 1 0 0 0 1 1h.5a1.5 1.5 0 0 1 0 3H14a1 1 0 0 0-1 1v.5a1.5 1.5 0 0 1-3 0V8a1 1 0 0 0-1-1h-.5a1.5 1.5 0 0 1 0-3H8a1 1 0 0 0 1-1v-.5ZM5.5 6.93l-1.42 1.42A.5.5 0 0 0 4.4 9.07l1.42-1.42a.5.5 0 0 0-.32-.72ZM14.07 4.4a.5.5 0 0 0-.72-.32L11.93 5.5a.5.5 0 0 0 .72.32l1.42-1.42ZM2 10.5a1.5 1.5 0 0 1 3 0V11a1 1 0 0 0 1 1h.5a1.5 1.5 0 0 1 0 3H6a1 1 0 0 0-1 1v.5a1.5 1.5 0 0 1-3 0V14a1 1 0 0 0-1-1h-.5a1.5 1.5 0 0 1 0-3H2a1 1 0 0 0 1-1v-.5Z" />
    </svg>
);

const EditIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
         <path d="M5.433 13.917l1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3L10.585 12.42a4 4 0 0 1-1.343.888l-3.154 1.262a.5.5 0 0 1-.656-.653z" />
         <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
    </svg>
);

const ClockIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75l4 2a.75.75 0 0 0 .75-1.5l-3.25-1.625V5Z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
    <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
  </svg>
);

const SpeakerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M7.11 8.153a.75.75 0 0 1 .447.882A3.502 3.502 0 0 0 9.25 12c.99 0 1.88-.415 2.5-1.076a.75.75 0 1 1 1.134.986A5 5 0 0 1 9.25 13.5a5 5 0 0 1-3.6-1.528.75.75 0 0 1 .46-1.819ZM15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" />
        <path d="M10 5a.75.75 0 0 1 .75.75v.01a.75.75 0 0 1-1.5 0V5.75A.75.75 0 0 1 10 5Z" />
    </svg>
);

const SoundWaveIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} >
        <path fillRule="evenodd" d="M12.26 3.26a.75.75 0 0 1 .74 1.053 6 6 0 0 1 0 15.374.75.75 0 0 1-.74 1.053 7.5 7.5 0 0 0 0-17.48Z" clipRule="evenodd" />
        <path d="M15.75 7.5a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0v-7.5a.75.75 0 0 1 .75-.75Z" />
        <path d="M8.25 6a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-1.5 0V6.75a.75.75 0 0 1 .75-.75Z" />
        <path d="M18.75 9a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5a.75.75 0 0 1 .75-.75Z" />
        <path d="M5.25 9.75a.75.75 0 0 1 .75-.75h.01a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9.75Z" />
    </svg>
);

const PlusIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
    </svg>
);

const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} >
        <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 1 0 .53 1.402l1.012-.302a.75.75 0 0 1 .848.575L7 10.5h6l.98-4.184a.75.75 0 0 1 .848-.575l1.012.302a.75.75 0 0 0 .53-1.402C15.58 4.413 14.795 4.27 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4.5c.414 0 .75.336.75.75V10h-1.5V5.25c0-.414.336-.75.75-.75ZM8.5 11.75a.75.75 0 0 0-1.5 0v3.5a.75.75 0 0 0 1.5 0v-3.5ZM11.5 11.75a.75.75 0 0 1 1.5 0v3.5a.75.75 0 0 1-1.5 0v-3.5Z" clipRule="evenodd" />
    </svg>
);

const BrainIcon: React.FC<{ className?: string }> = ({ className }) => (
     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className} >
        <path fillRule="evenodd" d="M7.75 2.012a.75.75 0 0 1 .494.698l.004.024v.232c0 .414.336.75.75.75h2.996a.75.75 0 0 0 .75-.75v-.232a.75.75 0 0 1 1.244-.522 9.5 9.5 0 0 1 3.553 6.138.75.75 0 0 1-1.49.155 8 8 0 0 0-2.8-5.013l-.002-.002A2.25 2.25 0 0 0 12 5.25h-4a2.25 2.25 0 0 0-2.247 2.122 8 8 0 0 0-2.8 5.013.75.75 0 1 1-1.49-.155 9.5 9.5 0 0 1 3.553-6.138A.75.75 0 0 1 7.75 2.012ZM6.46 12.24a.75.75 0 0 1 .698-.494l.024-.004h5.632a.75.75 0 0 1 .522 1.244 9.5 9.5 0 0 1-6.138 3.553.75.75 0 0 1-.155-1.49 8 8 0 0 0 5.013-2.8l.002-.002A2.25 2.25 0 0 0 14.75 12h-9.5a2.25 2.25 0 0 0-2.122-2.247 8 8 0 0 0-5.013-2.8.75.75 0 0 1-.155-1.49 9.5 9.5 0 0 1 6.138 3.553.75.75 0 0 1 .494.698Z" clipRule="evenodd" />
    </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.626-.89.41-1.412A9.958 9.958 0 0 0 10 12c-2.31 0-4.438.784-6.131 2.1-.43.333-.626-.89-.41 1.412Z" />
    </svg>
);

const DocumentTextIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 0 0 3 3.5v13A1.5 1.5 0 0 0 4.5 18h11a1.5 1.5 0 0 0 1.5-1.5V7.621a1.5 1.5 0 0 0-.44-1.06l-4.12-4.122A1.5 1.5 0 0 0 11.378 2H4.5Zm2.25 8.5a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Zm0 3a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Z" clipRule="evenodd" />
    </svg>
);

const VideoCameraIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M3.25 4A2.25 2.25 0 0 0 1 6.25v7.5A2.25 2.25 0 0 0 3.25 16h7.5A2.25 2.25 0 0 0 13 13.75v-7.5A2.25 2.25 0 0 0 10.75 4h-7.5ZM19 4.75a.75.75 0 0 0-1.28-.53l-3 3a.75.75 0 0 0-.22.53v4.5c0 .199.079.39.22.53l3 3a.75.75 0 0 0 1.28-.53V4.75Z" />
    </svg>
);


const SmallSpinner: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`animate-spin rounded-full h-5 w-5 border-b-2 border-t-2 border-gray-200 ${className ?? ''}`}></div>
);

// --- Audio Visualizer Component ---
const AudioVisualizer: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
    if (!isPlaying) return null;
    return (
        <div className="flex items-end gap-1 h-8 mx-auto">
            <div className="audio-bar" style={{ animationDelay: '0s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.1s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.2s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.3s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.4s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.2s' }}></div>
            <div className="audio-bar" style={{ animationDelay: '0.1s' }}></div>
        </div>
    );
};

// --- Audio Utility Functions ---
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

function createWavBlob(pcmData: Uint8Array, sampleRate: number, numChannels: number, bitsPerSample: number): Blob {
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);
    const dataSize = pcmData.length;
    const fileSize = 36 + dataSize;
    const buffer = new ArrayBuffer(44);
    const view = new DataView(buffer);
    writeString(view, 0, 'RIFF');
    view.setUint32(4, fileSize, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);
    return new Blob([view, pcmData], { type: 'audio/wav' });
}

// --- Main App Component ---

// --- TTS Studio Constants ---
interface VoiceOption {
    name: string;
    gender: 'Male' | 'Female';
}

const VOICE_LIST: VoiceOption[] = [
    { name: 'Sulafat', gender: 'Female' },
    { name: 'Sadaltager', gender: 'Female' },
    { name: 'Vindemiatrix', gender: 'Female' },
    { name: 'Zubenelgenubi', gender: 'Male' },
    { name: 'Achird', gender: 'Female' },
    { name: 'Pulcherrima', gender: 'Female' },
    { name: 'Gacrux', gender: 'Male' },
    { name: 'Schedar', gender: 'Male' },
    { name: 'Alnilam', gender: 'Male' },
    { name: 'Achernar', gender: 'Male' },
    { name: 'Laomedeia', gender: 'Female' },
    { name: 'Rasaigethi', gender: 'Male' },
    { name: 'Algenib', gender: 'Male' },
    { name: 'Erinome', gender: 'Female' },
    { name: 'Despina', gender: 'Female' },
    { name: 'Algieba', gender: 'Female' },
    { name: 'Umbriel', gender: 'Male' },
    { name: 'Iapetus', gender: 'Male' }, 
    { name: 'Enceladus', gender: 'Male' },
    { name: 'Autonoe', gender: 'Female' },
    { name: 'Callirrhoe', gender: 'Female' },
    { name: 'Aoede', gender: 'Female' },
    { name: 'Orus', gender: 'Male' },
    // Keeping a few basics just in case, but prioritized user list above
    { name: 'Kore', gender: 'Female' },
    { name: 'Puck', gender: 'Male' },
    { name: 'Charon', gender: 'Male' },
    { name: 'Fenrir', gender: 'Male' },
    { name: 'Zephyr', gender: 'Female' }
];

const emotions = [
    'সুখী 😊', 'দুঃখিত 😢', 'রাগান্বিত 😠', 'ভীত 😨', 'অবাক 😲', 'প্রেমময় ❤️', 'আত্মবিশ্বাসী 😎', 'উদ্বিগ্ন 😰', 'কৌতূহলী 🤔', 'নিরপেক্ষ 😐', 'আনন্দিত 😁', 'উত্তেজিত 🤩', 'গর্বিত 😌', 'শান্ত 🧘', 'আশাবাদী 🙏', 'একাকী 😔', 'হতাশ 😞', 'লজ্জিত 😳', 'অনুতপ্ত 😥', 'ঈর্ষান্বিত 😒', 'অবজ্ঞা 🤢', 'বিতৃষ্ণা 🤮', 'হতবাক 🤯', 'বিস্মিত 😮', 'বিশ্বাসী 🤗', 'কৃতজ্ঞ 🥰', 'লাজুক 😊', 'একঘেয়ে 🥱', 'ক্লান্ত 😴', 'চৌতুকপূর্ণ 😜', 'দুষ্টু 😈', 'দৃঢ়সংকল্প 💪', 'সন্দেহপ্রবণ 🤨', 'বিভ্রান্ত 😵‍💫', 'বিরক্ত 😤', 'হতাশাগ্রস্ত 😩', 'অভিভূত 🤯', 'বিজয়ী 🥳', 'রোমান্টিক 😍', 'সহানুভূতিশীল 🤗', 'চিন্তিত 😟'
];
const voiceTypes = {
  "Style": ["Storyteller", "Cinematic", "Comedic"],
  "Human": ["Old Man", "Young Hero", "Child", "Heroine", "Villain", "King", "Sage"],
  "Fantasy": ["Witch", "Ogre", "Fairy", "Goblin", "Dragon", "Ghost", "Vampire"],
  "Non-Human": [
    "Metallic Robot", "Cute Alien", "Deep Space Monster", "Floating Spirit",
    "Talking Flame", "Stone Golem", "Digital Virus", "Ancient Tree",
    "Water Nymph", "Insectoid", "Shadow Creature", "Friendly Ghost",
    "Cyborg Commander", "Electric Sprite", "Alien Queen", "Cosmic Cat",
    "Rock Monster", "Evil AI", "Celestial Angel", "Microbot Swarm"
  ],
};

// Map for 100% realistic voice acting instructions based on creature type
const voiceTypeAttributes: Record<string, string> = {
    "Ogre": "Monstrous, Deep, Gravelly, Slow, Scary, Threatening, Heavy Breathing",
    "Witch": "Raspy, High-pitched, Cackling, Evil, Old, Creepy",
    "Dragon": "Deep, Resonant, Powerful, Growling, Majestic, Ancient",
    "Fairy": "Light, Airy, High-pitched, Musical, Gentle, Fluttering",
    "Ghost": "Ethereal, Whispering, Echoing, Spooky, Hollow, Sad",
    "Giant": "Booming, Heavy, Slow, Deep, Earth-shaking",
    "Robot": "Monotone, Metallic, Staccato, Glitchy, Precise",
    "Demon": "Dark, Sinister, Growling, Intense, Malevolent",
    "Angel": "Soft, Melodic, Divine, Echoing, Serene",
    "Alien": "Strange, Garbled, High-pitched, Rapid, Unearthly",
    "Old Man": "Raspy, Weak, Shaky, Wise, Coughing",
    "Child": "High-pitched, Fast, Energetic, Innocent, Playful",
    "Villain": "Sinister, Arrogant, Cold, Calculating, Smooth",
    "Heroine": "Brave, Clear, Emotional, Strong, Determined",
    "Young Hero": "Energetic, Brave, Passionate, Youthful",
    "King": "Commanding, Royal, Deep, Authoritative, Regal"
};

const speechStyles = [
  "Default", "Walking-Talking", "Running-Talking", "Sitting-Talking", "Whispering", "Shouting", "Stammering", "Breath-Heavy", "Dramatic"
];
const vocalEffects = [
    { display: 'কোনোটিই নয়', value: 'Default' },
    { display: 'সাধারণ হাসি', value: 'laughs' },
    { display: 'খিলখিল হাসি', value: 'giggles' },
    { display: 'মুচকি হাসি', value: 'chuckles' },
    { display: 'কান্না', value: 'cries' },
    { display: 'ফোঁপানো', value: 'sobs' },
    { display: 'গোঙানো', value: 'whimpers' },
    { display: 'দীর্ঘশ্বাস', value: 'sighs' },
    { display: 'দম নেওয়া', value: 'gasps' },
    { display: 'গলা পরিষ্কার করা', value: 'clears throat' },
];

const STORYBOARD_STYLES = [
    { label: "3D Cartoon (Pixar Style)", value: "in the style of a 3D cartoon for children, vibrant colors, cinematic lighting, Pixar animation style" },
    { label: "Western Comic Book", value: "Western comic book animation style" },
    { label: "Modern Western Animation", value: "The art has clean, bold lines and a bright color palette. Modern Western animation style" },
    { label: "Stylized 3D Fantasy", value: "Stylized 3D Fantasy Animation, Disney-DreamWorks vibe, Realistic lighting, AI-CGI feel" },
    { label: "3D Islamic Cartoon", value: "in the style of a 3D Islamic cartoon for children, vibrant colors, cinematic lighting, Pixar animation style" }
];

// Concise English keywords suitable for [Voice: ...] format
const narratorInstruction = "Professional Bengali Storyteller, Fairy Tale Narrator, Rupkotha Style, Highly Expressive, Dramatic, Magical, Engaging, Deeply Human, Immersive Storytelling, Modulation for Effect, Clear Articulation";

// Helper to display Bengali Numerals
const toBengaliNumeral = (num: number): string => {
    const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().split('').map(d => bengaliDigits[parseInt(d)] || d).join('');
};

interface TTSCharacterState {
    id: string;
    name: string;
    voice: string;
    voiceType: string;
}

interface TTSDialogueLineState {
    id: string;
    characterId: string;
    text: string;
    emotion: string;
    speechStyle: string;
    vocalEffect: string;
}

const characterColors = ['#38bdf8', '#fb923c', '#a78bfa', '#f472b6', '#4ade80', '#facc15', '#2dd4bf', '#e879f9'];
const getCharacterColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash % characterColors.length);
    return characterColors[index];
};


export default function App() {
  
  const initialData = useMemo(() => {
    const narratorId = crypto.randomUUID();
    const monsterId = crypto.randomUUID();
    const heroId = crypto.randomUUID();
    const witchId = crypto.randomUUID();

    const characters: TTSCharacterState[] = [
        { id: narratorId, name: 'বর্ণনাকারী', voice: 'Sulafat', voiceType: 'Storyteller' },
        { id: monsterId, name: 'রাক্ষস', voice: 'Schedar', voiceType: 'Ogre' },
        { id: heroId, name: 'রাজকুমার', voice: 'Alnilam', voiceType: 'Young Hero' },
        { id: witchId, name: 'ডাইনী', voice: 'Vindemiatrix', voiceType: 'Witch' }
    ];

    const dialogue: TTSDialogueLineState[] = [
        { id: crypto.randomUUID(), characterId: narratorId, text: 'গভীর জঙ্গলের ভেতরে, এক অন্ধকার গুহায় বাস করতো এক ভয়ঙ্কর রাক্ষস।', emotion: 'ভীত 😨', speechStyle: 'Whispering', vocalEffect: 'Default' },
        { id: crypto.randomUUID(), characterId: monsterId, text: 'এই জঙ্গল আমার রাজ্য! কে আছিস আমার সামনে আসার সাহস করিস?', emotion: 'রাগান্বিত 😠', speechStyle: 'Shouting', vocalEffect: 'laughs' },
        { id: crypto.randomUUID(), characterId: narratorId, text: 'কিন্তু অদম্য সাহসী এক রাজকুমার সেই রাক্ষসকে পরাজিত করার শপথ নিলো।', emotion: 'আত্মবিশ্বাসী 😎', speechStyle: 'Dramatic', vocalEffect: 'Default' },
        { id: crypto.randomUUID(), characterId: heroId, text: 'দুষ্ট রাক্ষস, তোর দিন শেষ! আমি প্রজাদের রক্ষা করতে এসেছি!', emotion: 'দৃঢ়সংকল্প 💪', speechStyle: 'Shouting', vocalEffect: 'Default' },
        { id: crypto.randomUUID(), characterId: narratorId, text: 'কিন্তু রাজকুমার জানতো না, সেই রাক্ষস ছিল এক ডাইনীর পোষা।', emotion: 'অবাক 😲', speechStyle: 'Dramatic', vocalEffect: 'Default' },
        { id: crypto.randomUUID(), characterId: witchId, text: 'বোকা রাজকুমার! তুই আমার ফাঁদে পা দিয়েছিস!', emotion: 'দুষ্টু 😈', speechStyle: 'Dramatic', vocalEffect: 'giggles' },
    ];
    return { characters, dialogue };
  }, []);

  const [ttsCharacters, setTtsCharacters] = useState<TTSCharacterState[]>(initialData.characters);
  const [ttsDialogue, setTtsDialogue] = useState<TTSDialogueLineState[]>(initialData.dialogue);
  const [isGeneratingTTS, setIsGeneratingTTS] = useState<boolean>(false);
  const [ttsAudioData, setTtsAudioData] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement>(null);
  const [isAdapting, setIsAdapting] = useState<Record<string, boolean>>({});
  const [isFormattingVerbs, setIsFormattingVerbs] = useState<Record<string, boolean>>({});
  const [isDetectingEmotion, setIsDetectingEmotion] = useState<Record<string, boolean>>({});
  
  // Script Generation State
  const [scriptPrompt, setScriptPrompt] = useState<string>('');
  const [storyDuration, setStoryDuration] = useState<number>(2);
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [autoGenerateStoryboard, setAutoGenerateStoryboard] = useState<boolean>(true);

  // Storyboard Generation State
  const [storyboardText, setStoryboardText] = useState<string>('');
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState<boolean>(false);
  const [selectedStoryboardStyle, setSelectedStoryboardStyle] = useState<string>(STORYBOARD_STYLES[0].value);

  // Create Fireflies
  const fireflies = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        style: {
            left: `${Math.random() * 100}vw`,
            top: `${Math.random() * 100}vh`,
            animationDuration: `${Math.random() * 50 + 50}s`,
            animationDelay: `${Math.random() * -50}s`
        }
    }));
  }, []);

  const stopCurrentAudio = useCallback(() => {
      if(ttsAudioRef.current){
          ttsAudioRef.current.pause();
          ttsAudioRef.current.src = '';
      }
  }, []);
  
  const handleAddCharacter = () => {
    const newChar: TTSCharacterState = {
        id: crypto.randomUUID(),
        name: `চরিত্র ${ttsCharacters.length}`,
        voice: VOICE_LIST[(ttsCharacters.length) % VOICE_LIST.length].name,
        voiceType: 'Young Hero',
    };
    setTtsCharacters([...ttsCharacters, newChar]);
  };

  const handleRemoveCharacter = (id: string) => {
    setTtsCharacters(ttsCharacters.filter(c => c.id !== id));
    setTtsDialogue(ttsDialogue.filter(d => d.characterId !== id));
  };
  
  const handleUpdateCharacter = (id: string, field: 'name' | 'voice' | 'voiceType', value: string) => {
    setTtsCharacters(ttsCharacters.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleAddDialogueLine = () => {
    const lastCharacterId = ttsDialogue[ttsDialogue.length - 1]?.characterId;
    const lastCharIndex = ttsCharacters.findIndex(c => c.id === lastCharacterId);
    const nextCharIndex = ttsCharacters.length > 1 ? (lastCharIndex + 1) % ttsCharacters.length : 0;
    const newDialogue: TTSDialogueLineState = {
        id: crypto.randomUUID(),
        characterId: ttsCharacters[nextCharIndex]?.id || ttsCharacters[0]?.id || '',
        text: '',
        emotion: 'নিরপেক্ষ 😐',
        speechStyle: 'Default',
        vocalEffect: 'Default',
    };
    setTtsDialogue([...ttsDialogue, newDialogue]);
  };

  const handleRemoveDialogueLine = (id: string) => {
    setTtsDialogue(ttsDialogue.filter(d => d.id !== id));
  };

  const handleUpdateDialogueLine = (id: string, field: 'characterId' | 'text' | 'emotion' | 'speechStyle' | 'vocalEffect', value: string) => {
    setTtsDialogue(ttsDialogue.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const handleAdaptDialogue = async (lineId: string) => {
    const line = ttsDialogue.find(d => d.id === lineId);
    const character = ttsCharacters.find(c => c.id === line?.characterId);
    if (!line || !character || !line.text.trim()) return;

    setIsAdapting(prev => ({ ...prev, [lineId]: true }));
    setTtsError(null);
    try {
        const adaptedText = await adaptDialogue(line.text, character.voiceType, line.emotion, line.speechStyle);
        handleUpdateDialogueLine(lineId, 'text', adaptedText);
    } catch (error) {
        setTtsError("সংলাপ পুনর্লিখন করতে ব্যর্থ হয়েছে।");
    } finally {
        setIsAdapting(prev => ({ ...prev, [lineId]: false }));
    }
  };

  const handleFormatVerbs = async (lineId: string) => {
    const line = ttsDialogue.find(d => d.id === lineId);
    if (!line || !line.text.trim()) return;

    setIsFormattingVerbs(prev => ({ ...prev, [lineId]: true }));
    setTtsError(null);
    try {
        const formattedText = await formatBengaliVerbs(line.text);
        handleUpdateDialogueLine(lineId, 'text', formattedText);
    } catch (error) {
        setTtsError("ক্রিয়াপদ ফরম্যাট করতে ব্যর্থ হয়েছে।");
    } finally {
        setIsFormattingVerbs(prev => ({ ...prev, [lineId]: false }));
    }
  };

  const handleDetectEmotionForLine = async (lineId: string) => {
    const line = ttsDialogue.find(d => d.id === lineId);
    if (!line || !line.text.trim()) return;

    setIsDetectingEmotion(prev => ({ ...prev, [lineId]: true }));
    setTtsError(null);
    try {
        const detectedEmotion = await detectEmotionFromDialogue(line.text);
        handleUpdateDialogueLine(lineId, 'emotion', detectedEmotion);
    } catch (error) {
        setTtsError("সংলাপ থেকে আবেগ সনাক্ত করতে ব্যর্থ হয়েছে।");
    } finally {
        setIsDetectingEmotion(prev => ({ ...prev, [lineId]: false }));
    }
  };

  // Separated helper to auto-trigger storyboard
  const generateAutoStoryboard = async (prompt: string, chars: TTSCharacterState[], dial: TTSDialogueLineState[], style: string) => {
      setIsGeneratingStoryboard(true);
      try {
          // Use the prompt or a default
          const concept = prompt.trim() || "Generated Story";
          const result = await generateStoryboard(concept, chars, dial, style);
          setStoryboardText(result);
      } catch (error) {
          console.error("Auto storyboard error:", error);
          // We set an error but try not to disrupt the main script success view too much
          setTtsError("গল্প তৈরি হয়েছে, কিন্তু স্টোরিবোর্ড তৈরি করতে ব্যর্থ হয়েছে।");
      } finally {
          setIsGeneratingStoryboard(false);
      }
  };

  const handleGenerateScript = async () => {
    if (!scriptPrompt.trim()) return;
    setIsGeneratingScript(true);
    setTtsError(null);
    stopCurrentAudio();
    setTtsAudioData(null);
    setStoryboardText('');

    try {
        const scriptData: GeneratedScript = await generateScriptFromConcept(scriptPrompt, storyDuration);
        
        // 1. Map Characters
        const newCharacters: TTSCharacterState[] = scriptData.characters.map((char, index) => ({
            id: crypto.randomUUID(),
            name: char.name,
            voiceType: char.voiceType,
            voice: VOICE_LIST[index % VOICE_LIST.length].name // Round-robin assignment
        }));

        // 2. Map Dialogue
        const newDialogue: TTSDialogueLineState[] = [];
        
        scriptData.dialogue.forEach(line => {
             // Find matching character by name
             const char = newCharacters.find(c => c.name === line.characterName);
             if (char) {
                 newDialogue.push({
                     id: crypto.randomUUID(),
                     characterId: char.id,
                     text: line.text,
                     emotion: line.emotion,
                     speechStyle: line.speechStyle,
                     vocalEffect: line.vocalEffect
                 });
             }
        });

        if (newCharacters.length > 0 && newDialogue.length > 0) {
            setTtsCharacters(newCharacters);
            setTtsDialogue(newDialogue);
            
            // Check auto-generation flag
            if (autoGenerateStoryboard) {
                // Do not await here if you want the script UI to unlock immediately, 
                // but usually we want to show loading until the script is fully done.
                // However, since they are separate panels, let's unlock script panel 
                // and let the storyboard panel show its own loading state.
                generateAutoStoryboard(scriptPrompt, newCharacters, newDialogue, selectedStoryboardStyle);
            }

        } else {
            setTtsError("AI স্ক্রিপ্ট তৈরি করতে পারেনি। অনুগ্রহ করে আবার চেষ্টা করুন।");
        }

    } catch (error) {
        setTtsError("AI স্ক্রিপ্ট জেনারেশনের সময় একটি ত্রুটি ঘটেছে।");
    } finally {
        setIsGeneratingScript(false);
    }
  };

  const handleGenerateStoryboard = async () => {
    if (ttsDialogue.length === 0) {
        setTtsError("স্টোরিবোর্ড তৈরি করার আগে একটি গল্প তৈরি করুন বা লিখুন।");
        return;
    }
    setIsGeneratingStoryboard(true);
    setTtsError(null);
    try {
        // Use the original script prompt if available, otherwise just use "Custom Story" as the concept
        const concept = scriptPrompt.trim() || "A custom story written by the user";
        const result = await generateStoryboard(concept, ttsCharacters, ttsDialogue, selectedStoryboardStyle);
        setStoryboardText(result);
    } catch (error) {
        setTtsError("স্টোরিবোর্ড তৈরি করতে ব্যর্থ হয়েছে।");
    } finally {
        setIsGeneratingStoryboard(false);
    }
  };

  const handleExportStoryboard = () => {
      if (!storyboardText) return;
      const blob = new Blob([storyboardText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `storyboard_${new Date().getTime()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
  };

  const handleExportScript = () => {
      let content = ``;
      
      ttsDialogue.forEach((line) => {
          const char = ttsCharacters.find(c => c.id === line.characterId);
          const charName = char?.name || 'অজানা';
          content += `${charName}: ${line.text}\n\n`;
      });

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `story_script_${new Date().getTime()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
  };


  const handleGenerateTTS = async () => {
    stopCurrentAudio();
    setIsGeneratingTTS(true);
    setTtsError(null);
    setTtsAudioData(null);
    
    const charactersForApi: TTSCharacter[] = ttsCharacters.map(({ name, voice }) => ({ name, voice }));
    const getToneInstruction = (emotion: string, speechStyle: string): string => {
        const cleanEmotion = emotion.split(' ')[0];
        let parts: string[] = [];
        
        // Map emotions to English adjectives - ENHANCED LIST for "100% Perfect Emotion"
        switch (cleanEmotion) {
            case 'রাগান্বিত': parts.push('Angry', 'Furious', 'Aggressive', 'Loud', 'Intense', 'Grating', 'Hateful'); break;
            case 'দুঃখিত': parts.push('Sad', 'Grieving', 'Heartbroken', 'Sobbing tone', 'Slow', 'Melancholic', 'Depressed'); break;
            case 'সুখী': parts.push('Happy', 'Cheerful', 'Joyful', 'Laughing tone', 'Bright', 'Upbeat'); break;
            case 'প্রেমময়': parts.push('Loving', 'Romantic', 'Warm', 'Gentle', 'Intimate', 'Soft', 'Tender'); break;
            case 'ভীত': parts.push('Scared', 'Terrified', 'Trembling', 'Panic', 'Breathless', 'Urgent', 'Shaky'); break;
            case 'অবাক': parts.push('Shocked', 'Amazed', 'Disbelief', 'High Energy', 'Gasping', 'Stunned'); break;
            case 'আত্মবিশ্বাসী': parts.push('Confident', 'Bold', 'Strong', 'Assertive', 'Commanding', 'Steady'); break;
            case 'উদ্বিগ্ন': parts.push('Anxious', 'Nervous', 'Wavering', 'Hesitant', 'Worried', 'Uneasy'); break;
            case 'কৌতূহলী': parts.push('Curious', 'Inquisitive', 'Questioning', 'Intrigued', 'Interested'); break;
            case 'নিরপেক্ষ': parts.push('Neutral', 'Calm', 'Natural', 'Conversational', 'Clear'); break;
            case 'আনন্দিত': parts.push('Delighted', 'Joyful', 'Bright', 'Enthusiastic', 'Festive', 'Radiant'); break;
            case 'উত্তেজিত': parts.push('Excited', 'Thrilled', 'Fast', 'Energetic', 'High Pitch', 'Eager'); break;
            case 'গর্বিত': parts.push('Proud', 'Arrogant', 'Bold', 'Satisfied', 'Boastful', 'Haughty'); break;
            case 'শান্ত': parts.push('Calm', 'Peaceful', 'Serene', 'Slow', 'Soothing', 'Relaxed'); break;
            case 'দুষ্টু': parts.push('Mischievous', 'Playful', 'Cunning', 'Sly', 'Teasing', 'Wicked'); break;
            case 'হতাশ': parts.push('Disappointed', 'Frustrated', 'Hopeless', 'Defeated'); break;
            case 'লজ্জিত': parts.push('Shy', 'Embarrassed', 'Bashful', 'Quiet'); break;
            case 'রহস্যময়': parts.push('Mysterious', 'Whispering', 'Dark', 'Secretive'); break;
            default: parts.push('Natural', 'Expressive', 'Acting');
        }

        if (speechStyle !== 'Default') {
             parts.push(speechStyle);
        }
        
        return parts.join(', ');
    };
    
    const dialogueForApi: TTSDialogueLine[] = ttsDialogue.map(line => {
        const character = ttsCharacters.find(c => c.id === line.characterId);
        if (!character) return null;
        let toneInstruction: string;
        if (character.voiceType === 'Storyteller') {
            toneInstruction = narratorInstruction;
        } else {
            const baseInstruction = getToneInstruction(line.emotion, line.speechStyle);
            // Append specific voice attributes for fantasy characters to ensure realistic performance
            const specificAttributes = voiceTypeAttributes[character.voiceType] || "";
            // ADDED specific attributes and "Voice Acting, Realistic Performance"
            toneInstruction = `${character.voiceType}, ${specificAttributes}, Voice Acting, Realistic Performance, ${baseInstruction}`;
        }
        return { characterName: character.name, text: line.text, tone: toneInstruction, vocalEffect: line.vocalEffect };
    }).filter((d): d is TTSDialogueLine => d !== null && !!d.characterName && !!d.text.trim());

    if (dialogueForApi.length === 0) {
        setTtsError("অডিও জেনারেট করার জন্য অনুগ্রহ করে কিছু সংলাপ লিখুন।");
        setIsGeneratingTTS(false);
        return;
    }

    try {
        const base64Audio = await generateMultiVoiceAudio(charactersForApi, dialogueForApi);
        setTtsAudioData(base64Audio);
        const pcmData = decode(base64Audio);
        const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
        const url = URL.createObjectURL(wavBlob);
        if(ttsAudioRef.current){
            ttsAudioRef.current.src = url;
            ttsAudioRef.current.play();
        }
    } catch (err) {
        setTtsError(err instanceof Error ? err.message : 'অডিও জেনারেট করার সময় একটি অজানা ত্রুটি ঘটেছে।');
    } finally {
        setIsGeneratingTTS(false);
    }
  };

  const handleDownloadTTS = () => {
    if (!ttsAudioData) return;
    try {
        const pcmData = decode(ttsAudioData);
        const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
        const url = URL.createObjectURL(wavBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `bangla_tts_dialogue.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (err) {
        setTtsError("ডাউনলোড ফাইল তৈরি করতে ব্যর্থ হয়েছে।");
    }
  };
  
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-sky-500 selection:text-white overflow-hidden relative">
      <div className="absolute inset-0 -z-10 h-full w-full animated-background"></div>
      
      {/* Floating Fireflies */}
      {fireflies.map((f) => (
          <div key={f.id} className="firefly" style={f.style}></div>
      ))}
      
      <main className="container mx-auto px-4 py-8 md:py-12 flex flex-col items-center relative z-10">
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-2">
             <div className="relative">
                 <SoundWaveIcon className="w-10 h-10 text-sky-400" />
                 {ttsAudioData && <div className="absolute inset-0 rounded-full bg-sky-400/20 animate-pulse-glow"></div>}
             </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-300 to-indigo-300">
               এনিমেশন জাদুকর
            </h1>
          </div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            একাধিক ভয়েস, আবেগ এবং শৈলী ব্যবহার করে জীবন্ত বাংলা কথোপকথন তৈরি করুন।
          </p>
        </header>

        {/* AI Script Generator Section */}
        <div className="w-full max-w-4xl mx-auto mb-10 bg-slate-900/60 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden group hover:border-purple-500/50 transition-colors">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <MagicWandIcon className="w-32 h-32 text-purple-500" />
            </div>
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-4 flex items-center gap-2">
                <MagicWandIcon className="w-6 h-6 text-purple-400" /> ম্যাজিক স্টোরি জেনারেটর (AI)
            </h2>
            <div className="flex flex-col md:flex-row gap-4 items-stretch">
                <div className="flex-1">
                    <textarea
                        value={scriptPrompt}
                        onChange={(e) => setScriptPrompt(e.target.value)}
                        placeholder="আপনার গল্পের টপিক বা ধারণা এখানে লিখুন... (যেমন: দুই বন্ধুর মধ্যে ক্রিকেট নিয়ে ঝগড়া)"
                        className="w-full h-full bg-slate-800/80 border border-slate-600 rounded-xl p-4 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none custom-scrollbar shadow-inner"
                        rows={2}
                    />
                </div>
                <div className="flex flex-col gap-2 min-w-[180px]">
                    <div className="relative h-full">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <ClockIcon className="h-5 w-5 text-purple-400" />
                         </div>
                        <select 
                            value={storyDuration} 
                            onChange={(e) => setStoryDuration(Number(e.target.value))}
                            className="w-full h-full bg-slate-800/80 border border-slate-600 rounded-xl pl-10 pr-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none font-medium cursor-pointer hover:bg-slate-700/80 transition-colors"
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(min => (
                                <option key={min} value={min}>
                                    {toBengaliNumeral(min)} মিনিট (~{toBengaliNumeral(min * 150)} শব্দ)
                                </option>
                            ))}
                        </select>
                    </div>
                     <div className="flex items-center gap-2 px-1 py-1">
                         <input 
                            type="checkbox" 
                            id="autoSb"
                            checked={autoGenerateStoryboard}
                            onChange={(e) => setAutoGenerateStoryboard(e.target.checked)}
                            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500 focus:ring-offset-0 cursor-pointer"
                         />
                         <label htmlFor="autoSb" className="text-xs text-slate-300 cursor-pointer select-none hover:text-white transition-colors">অটো স্টোরিবোর্ড</label>
                    </div>
                </div>
                <button
                    onClick={handleGenerateScript}
                    disabled={isGeneratingScript || !scriptPrompt.trim()}
                    className="btn-shine bg-gradient-to-br from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-purple-900/50 flex items-center justify-center min-w-[160px]"
                >
                    {isGeneratingScript ? (
                        <>
                            <SmallSpinner className="mr-2" /> লিখছে...
                        </>
                    ) : (
                        'গল্প তৈরি করুন'
                    )}
                </button>
            </div>
        </div>

        <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 animate-fade-in">
            {/* Left Panel: Characters & Dialogue */}
            <div className="flex-1 flex flex-col gap-8">
                {/* Character Panel */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/30 p-6 hover:border-slate-600 transition-colors">
                    <h2 className="text-2xl font-bold text-sky-300 mb-4">চরিত্রসমূহ</h2>
                    <div className="space-y-4">
                        {ttsCharacters.map((char) => (
                            <div key={char.id} className="grid grid-cols-[auto,1fr,auto] items-center gap-4 bg-slate-800/60 p-3 rounded-lg border border-slate-700 transition-all hover:border-sky-500/50">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-full bg-slate-700"><UserIcon className="w-5 h-5" style={{ color: getCharacterColor(char.id) }}/></div>
                                  <input type="text" value={char.name} onChange={(e) => handleUpdateCharacter(char.id, 'name', e.target.value)} className="w-32 bg-transparent text-lg font-semibold text-slate-100 focus:outline-none" placeholder="নাম দিন" />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <select value={char.voiceType} onChange={(e) => handleUpdateCharacter(char.id, 'voiceType', e.target.value)} className="bg-slate-700/80 border border-slate-600 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm">
                                      {Object.entries(voiceTypes).map(([group, types]) => (
                                          <optgroup label={group} key={group}>
                                              {types.map(v => <option key={v} value={v}>{v}</option>)}
                                          </optgroup>
                                      ))}
                                  </select>
                                  <select value={char.voice} onChange={(e) => handleUpdateCharacter(char.id, 'voice', e.target.value)} className="bg-slate-700/80 border border-slate-600 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm">
                                      {VOICE_LIST.map(v => <option key={v.name} value={v.name}>{v.name} ({v.gender})</option>)}
                                  </select>
                                </div>
                                <button onClick={() => handleRemoveCharacter(char.id)} className="text-slate-500 hover:text-red-400 p-1.5 rounded-full transition-colors" title="চরিত্র মুছুন"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={handleAddCharacter} className="w-full mt-4 flex items-center justify-center gap-2 bg-slate-800/50 border border-slate-700 hover:border-sky-500 hover:text-sky-300 text-slate-400 font-semibold py-2 px-4 rounded-lg transition-all duration-300">
                        <PlusIcon className="w-5 h-5"/> নতুন চরিত্র
                    </button>
                </div>
                {/* Dialogue Panel */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/30 p-6 hover:border-slate-600 transition-colors">
                    <h2 className="text-2xl font-bold text-sky-300 mb-4">সংলাপের স্ক্রিপ্ট</h2>
                    <div className="space-y-3">
                        {ttsDialogue.map((line) => (
                            <div key={line.id} className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-lg border border-slate-700 hover:bg-slate-800/80 transition-colors">
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-2 h-2 rounded-full mt-2" style={{ backgroundColor: getCharacterColor(line.characterId) }}></div>
                                    <select value={line.characterId} onChange={(e) => handleUpdateDialogueLine(line.id, 'characterId', e.target.value)} className="bg-transparent text-slate-300 font-semibold focus:outline-none w-28 text-center" style={{ color: getCharacterColor(line.characterId) }}>
                                        {ttsCharacters.map(c => <option key={c.id} value={c.id} className="bg-slate-800 text-slate-200">{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1 space-y-2">
                                    <textarea 
                                        value={line.text} 
                                        onChange={(e) => handleUpdateDialogueLine(line.id, 'text', e.target.value)} 
                                        className="w-full bg-slate-900/70 border border-slate-600 rounded-md p-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y custom-scrollbar"
                                        rows={3} 
                                        placeholder="সংলাপ লিখুন..."
                                        disabled={isAdapting[line.id] || isDetectingEmotion[line.id] || isFormattingVerbs[line.id]}
                                    />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <select value={line.emotion} onChange={(e) => handleUpdateDialogueLine(line.id, 'emotion', e.target.value)} disabled={isAdapting[line.id] || isDetectingEmotion[line.id] || isFormattingVerbs[line.id]} className="flex-1 min-w-[120px] bg-slate-700/80 border border-slate-600 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm">
                                            {emotions.map(e => <option key={e} value={e}>{e}</option>)}
                                        </select>
                                        <select value={line.speechStyle} onChange={(e) => handleUpdateDialogueLine(line.id, 'speechStyle', e.target.value)} disabled={isAdapting[line.id] || isDetectingEmotion[line.id] || isFormattingVerbs[line.id]} className="flex-1 min-w-[120px] bg-slate-700/80 border border-slate-600 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm">
                                            {speechStyles.map(e => <option key={e} value={e}>{e}</option>)}
                                        </select>
                                        <select value={line.vocalEffect} onChange={(e) => handleUpdateDialogueLine(line.id, 'vocalEffect', e.target.value)} disabled={isAdapting[line.id] || isDetectingEmotion[line.id] || isFormattingVerbs[line.id]} className="flex-1 min-w-[120px] bg-slate-700/80 border border-slate-600 rounded-md px-2 py-1 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm">
                                            {vocalEffects.map(e => <option key={e.value} value={e.value}>{e.display}</option>)}
                                        </select>
                                        <div className="flex gap-1">
                                            <button onClick={() => handleDetectEmotionForLine(line.id)} disabled={isDetectingEmotion[line.id] || !line.text.trim() || isAdapting[line.id] || isFormattingVerbs[line.id]} className="p-1.5 rounded-md text-purple-300 bg-slate-700/80 hover:bg-slate-600/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="অটো-ডিটেক্ট আবেগ">
                                                {isDetectingEmotion[line.id] ? <SmallSpinner className="w-5 h-5 border-purple-300" /> : <BrainIcon className="w-5 h-5" />}
                                            </button>
                                            <button onClick={() => handleAdaptDialogue(line.id)} disabled={isAdapting[line.id] || !line.text.trim() || isDetectingEmotion[line.id] || isFormattingVerbs[line.id]} className="p-1.5 rounded-md text-sky-300 bg-slate-700/80 hover:bg-slate-600/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="AI দিয়ে পুনর্লিখন">
                                                {isAdapting[line.id] ? <SmallSpinner className="w-5 h-5 border-sky-300" /> : <MagicWandIcon className="w-5 h-5" />}
                                            </button>
                                             <button onClick={() => handleFormatVerbs(line.id)} disabled={isFormattingVerbs[line.id] || !line.text.trim() || isDetectingEmotion[line.id] || isAdapting[line.id]} className="p-1.5 rounded-md text-amber-300 bg-slate-700/80 hover:bg-slate-600/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="ক্রিয়াপদ ও-কারান্ত করুন (Format Verbs)">
                                                {isFormattingVerbs[line.id] ? <SmallSpinner className="w-5 h-5 border-amber-300" /> : <EditIcon className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => handleRemoveDialogueLine(line.id)} className="text-slate-500 hover:text-red-400 p-1 rounded-full transition-colors self-center" title="সংলাপ মুছুন"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={handleAddDialogueLine} className="w-full mt-4 flex items-center justify-center gap-2 bg-slate-800/50 border border-dashed border-slate-600 hover:border-sky-500 text-slate-400 hover:text-sky-300 font-semibold py-2 px-4 rounded-lg transition-all duration-300">
                       <PlusIcon className="w-5 h-5"/> নতুন সংলাপ
                    </button>
                </div>

                {/* Storyboard Panel */}
                 <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/30 p-6 hover:border-slate-600 transition-colors">
                    <h2 className="text-2xl font-bold text-sky-300 mb-4 flex items-center gap-2">
                        <VideoCameraIcon className="w-6 h-6 text-sky-400" /> ভিডিও স্টোরিবোর্ড (Detailed Shot Breakdown)
                    </h2>
                    <div className="space-y-4">
                        <p className="text-slate-400 text-sm">
                           এই স্টোরিবোর্ডটি 100% ভিজ্যুয়াল কনসিস্টেন্সি, ডিটেইলড মোশন (Micro-expressions, Environment Dynamics) এবং লিপ-সিঙ্ক সহ প্রম্পট তৈরি করে।
                        </p>
                        
                        {/* Style Selector */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-slate-300">ভিডিও স্টাইল নির্বাচন করুন:</label>
                            <select 
                                value={selectedStoryboardStyle} 
                                onChange={(e) => setSelectedStoryboardStyle(e.target.value)}
                                className="w-full bg-slate-800/80 border border-slate-600 rounded-xl px-4 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                            >
                                {STORYBOARD_STYLES.map((style, idx) => (
                                    <option key={idx} value={style.value}>{style.label}</option>
                                ))}
                            </select>
                        </div>

                        <button 
                            onClick={handleGenerateStoryboard} 
                            disabled={isGeneratingStoryboard || ttsDialogue.length === 0}
                            className="btn-shine w-full sm:w-auto bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
                        >
                            {isGeneratingStoryboard ? (
                                <><SmallSpinner /> জেনারেট হচ্ছে...</>
                            ) : (
                                'স্টোরিবোর্ড তৈরি করুন'
                            )}
                        </button>

                        <div className="relative">
                            <textarea
                                value={storyboardText}
                                readOnly
                                className="w-full h-64 bg-slate-800/80 border border-slate-600 rounded-xl p-4 text-slate-300 font-mono text-sm focus:outline-none resize-y custom-scrollbar"
                                placeholder="এখানে বিস্তারিত শট ব্রেকডাউন এবং Romanized Bangla ডায়ালগ সহ স্টোরিবোর্ড দেখা যাবে..."
                            />
                            {storyboardText && (
                                <button 
                                    onClick={handleExportStoryboard}
                                    className="absolute top-2 right-2 bg-slate-700/80 hover:bg-slate-600 text-slate-200 p-2 rounded-lg transition-colors border border-slate-500/50"
                                    title="Download .txt"
                                >
                                    <DownloadIcon className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            {/* Right Panel: Actions & Preview */}
            <div className="w-full lg:w-[30rem] flex flex-col gap-8">
                 <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl shadow-black/30 p-6 sticky top-8 hover:border-slate-600 transition-colors">
                    <h2 className="text-2xl font-bold text-sky-300 mb-4">জেনারেট ও প্রিভিউ</h2>
                    <button onClick={handleGenerateTTS} disabled={isGeneratingTTS || ttsCharacters.length === 0} className="btn-shine w-full flex items-center justify-center gap-3 bg-sky-600 text-white font-bold py-3 px-8 rounded-full hover:bg-sky-500 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-sky-500/50 disabled:bg-slate-600 disabled:cursor-not-allowed transform hover:scale-105 active:scale-100 shadow-xl shadow-sky-900/20">
                        {isGeneratingTTS ? (
                            <>
                            <SmallSpinner />
                            <span>জেনারেট হচ্ছে...</span>
                            </>
                        ) : (
                            <>
                            <SpeakerIcon className="w-6 h-6" />
                            <span>অডিও জেনারেট করুন</span>
                            </>
                        )}
                    </button>
                    
                    {ttsError && (
                        <div className="mt-4 p-3 bg-red-900/50 border border-red-600/80 rounded-lg text-red-200 text-sm">
                            {ttsError}
                        </div>
                    )}
                    
                    {/* Audio Visualizer */}
                    <div className="mt-4 h-8">
                        <AudioVisualizer isPlaying={!!ttsAudioData && !isGeneratingTTS} />
                    </div>

                    <div className="mt-2 h-12 flex items-center justify-center">
                        <audio ref={ttsAudioRef} controls className={`w-full transition-opacity duration-300 ${!ttsAudioData ? 'opacity-0' : 'opacity-100'}`}></audio>
                    </div>
                    
                    <div className="flex flex-col gap-3 mt-4">
                        <button onClick={handleDownloadTTS} disabled={!ttsAudioData || isGeneratingTTS} className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-sky-600 text-sky-300 font-semibold py-2 px-2 rounded-xl hover:bg-sky-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                            <DownloadIcon className="w-5 h-5" /> অডিও ডাউনলোড (.wav)
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                            <button onClick={handleExportScript} disabled={ttsDialogue.length === 0} className="flex items-center justify-center gap-2 bg-transparent border-2 border-slate-500 text-slate-300 font-semibold py-2 px-2 rounded-xl hover:bg-slate-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                                <DocumentTextIcon className="w-5 h-5" /> স্ক্রিপ্ট (.txt)
                            </button>
                            <button onClick={handleExportStoryboard} disabled={!storyboardText} className="flex items-center justify-center gap-2 bg-transparent border-2 border-slate-500 text-slate-300 font-semibold py-2 px-2 rounded-xl hover:bg-slate-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                                <VideoCameraIcon className="w-5 h-5" /> স্টোরিবোর্ড (.txt)
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
      </main>
      <footer className="text-center py-6 mt-8 relative z-10">
        <p className="animate-text-gradient font-semibold text-lg bg-gradient-to-r from-sky-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Hanif's Ai Power | Powered by Gemini
        </p>
      </footer>
    </div>
  );
}