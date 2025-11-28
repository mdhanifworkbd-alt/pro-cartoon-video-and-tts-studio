import { GoogleGenAI, Modality, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export interface TTSCharacter {
    name: string;
    voice: string;
}

export interface TTSDialogueLine {
    characterName: string;
    text: string;
    tone?: string;
    vocalEffect?: string;
}

export interface GeneratedScript {
    characters: {
        name: string;
        voiceType: string;
    }[];
    dialogue: {
        characterName: string;
        text: string;
        emotion: string;
        speechStyle: string;
        vocalEffect: string;
    }[];
}

export async function generateMultiVoiceAudio(characters: TTSCharacter[], dialogue: TTSDialogueLine[]): Promise<string> {
    const audioParts: Uint8Array[] = [];

    for (const line of dialogue) {
        const char = characters.find(c => c.name === line.characterName);
        const voiceName = char ? char.voice : 'Kore'; 
        
        let textToSay = line.text;
        
        // Collect all voice instructions
        const instructions: string[] = [];

        // Add vocal effect (e.g., laughs, giggles) if present
        if (line.vocalEffect && line.vocalEffect !== 'Default') {
             instructions.push(line.vocalEffect);
        }
        
        // Add tone/style instructions
        if (line.tone) {
            instructions.push(line.tone);
        }

        // Construct final prompt with [Voice: ...] format
        if (instructions.length > 0) {
            // Split by comma, trim, filter empty, and remove duplicates
            const uniqueInstructions = Array.from(new Set(
                instructions.join(',').split(',').map(s => s.trim()).filter(s => s)
            ));
            textToSay = `${line.text} [Voice: ${uniqueInstructions.join(', ')}]`;
        }

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: textToSay }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: voiceName },
                        },
                    },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                audioParts.push(decode(base64Audio));
            }
        } catch (error) {
            console.error("TTS Generation Error for line:", line.text, error);
        }
    }

    if (audioParts.length === 0) {
        throw new Error("Could not generate audio.");
    }

    // Concatenate
    const totalLength = audioParts.reduce((acc, part) => acc + part.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const part of audioParts) {
        result.set(part, offset);
        offset += part.length;
    }

    return encode(result);
}

export async function generateScriptFromConcept(prompt: string, durationMinutes: number): Promise<GeneratedScript> {
    // Approx 130-150 words per minute for Bengali conversation
    const targetWordCount = durationMinutes * 150;

    const systemInstruction = `
    You are the Master Voice Director. Your task is to transform the user's concept into a production-ready audio drama script in Bengali.
    
    PHILOSOPHY: "Emotion is the language, Voice is the vehicle."
    - You believe 100% perfect acting comes from silence, breaths, and suppressed emotions.
    - Goal: Create "Voice Acting", not just "Voice Reading".
    - Each character's voice must be an echo of their inner world.

    INSTRUCTIONS:
    1. **Decode Emotional Core**: Identify the theme and emotional arc based on the concept: "${prompt}".
    2. **Narrator's Persona**: The narrator is not just reading; they are a character (e.g., Wise Grandparent, Mysterious Chronicler).
    3. **Character Voices**: Define distinct vocal identities.
    4. **Physical Vocalizations & Subtext**: 
       - You MUST include performance instructions, physical actions, and vocal sounds (breaths, sighs, laughs, stammers) in brackets [] within the 'text' field.
       - **IMPORTANT**: The instructions inside brackets MUST BE IN ENGLISH. The dialogue MUST BE IN BENGALI.
       - Example: "[Sighs deeply] আমি এটা বিশ্বাস করতে পারছি না... [Laughing] তুমি কি পাগল হলে?"
       - Make the script feel alive with these details.

    OUTPUT FORMAT: JSON
    Return a valid JSON object matching the schema.
    - **characters**: List of characters.
    - **dialogue**: Array of lines.
      - **text**: The Bengali dialogue text INCLUDING bracketed performance notes in English.
      - **emotion**: Choose the closest Bengali emotion: সুখী, দুঃখিত, রাগান্বিত, ভীত, অবাক, প্রেমময়, আত্মবিশ্বাসী, উদ্বিগ্ন, কৌতূহলী, নিরপেক্ষ, আনন্দিত, উত্তেজিত, গর্বিত, শান্ত, দুষ্টু, হতাশ, লজ্জিত, রহস্যময়.
      - **speechStyle**: Choose from: Default, Walking-Talking, Running-Talking, Sitting-Talking, Whispering, Shouting, Stammering, Breath-Heavy, Dramatic.
      - **vocalEffect**: Choose from: Default, laughs, giggles, chuckles, cries, sobs, whimpers, sighs, gasps, clears throat.

    Target Word Count: Approx ${targetWordCount} words.
    LANGUAGE: Bengali (Bangla).
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: systemInstruction,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    characters: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                voiceType: { type: Type.STRING }
                            }
                        }
                    },
                    dialogue: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                characterName: { type: Type.STRING },
                                text: { type: Type.STRING },
                                emotion: { type: Type.STRING },
                                speechStyle: { type: Type.STRING },
                                vocalEffect: { type: Type.STRING }
                            }
                        }
                    }
                }
            }
        }
    });

    const text = response.text;
    if (!text) throw new Error("No script generated");
    return JSON.parse(text);
}

export async function adaptDialogue(text: string, voiceType: string, emotion: string, style: string): Promise<string> {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Rewrite this Bengali dialogue line to match the character and emotion better.
        Character: ${voiceType}
        Emotion: ${emotion}
        Style: ${style}
        Original: "${text}"
        Output only the rewritten text in Bengali.`
    });
    return response.text?.trim() || text;
}

export async function detectEmotionFromDialogue(text: string): Promise<string> {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Detect the emotion of this Bengali text: "${text}".
        Return one of: সুখী, দুঃখিত, রাগান্বিত, ভীত, অবাক, প্রেমময়, আত্মবিশ্বাসী, উদ্বিগ্ন, কৌতূহলী, নিরপেক্ষ.
        Output only the word.`
    });
    return response.text?.trim() || "নিরপেক্ষ";
}

export async function formatBengaliVerbs(text: string): Promise<string> {
     const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Convert the verbs in this Bengali text to their "o-kar" ending form (Sadhu/Cholit mix) for better storytelling flow where natural.
        Input: "${text}"
        Output only the processed text.`
    });
    return response.text?.trim() || text;
}

export async function generateStoryboard(concept: string, characters: any[], dialogue: any[], style: string): Promise<string> {
    const script = dialogue.map((d: any) => {
        const char = characters.find((c: any) => c.id === d.characterId);
        return `${char ? char.name : 'Unknown'}: ${d.text}`;
    }).join('\n');

    // Filter out narrators from the visual character list to prevent them from being generated in images
    const visualCharacters = characters.filter((c: any) => 
        c.voiceType !== 'Storyteller' && 
        c.name !== 'বর্ণনাকারী' && 
        !c.name.toLowerCase().includes('narrator')
    );

    const characterList = visualCharacters.map((c: any) => `${c.name} (${c.voiceType})`).join(', ');

    const prompt = `
    Act as a professional Storyboard Artist and Animation Director. 
    Your goal is to create a production-ready video generation prompt list based on the provided script.
    
    CRITICAL REQUIREMENT: 100% VISUAL CONSISTENCY.
    
    1. **VISUAL CHARACTERS**: The following characters appear on screen: ${characterList}.
       - You must internally define a "Master Visual Reference" for each of these characters (specific clothing, colors, hair, age, accessories, unique marks like scars or hats).
       - You MUST repeat these EXACT visual details in EVERY SINGLE SHOT where they appear.
    
    2. **ENVIRONMENT CONSISTENCY**:
       - Define the specific location, weather, time of day, and light source direction.
       - Keep these LOGICALLY CONSISTENT across all shots.
    
    3. **NARRATOR (Voiceover) RULES**: 
       - The Narrator (Storyteller/বর্ণনাকারী) is INVISIBLE.
       - **NEVER** write the Narrator's dialogue lines in the output.
       - Instead, generate the **VISUAL SCENE** described by the Narrator.
       - If the Narrator says "The dragon flew over the castle", show the dragon flying over the castle. Do not write the text.

    STORY CONCEPT: ${concept}
    VISUAL STYLE: ${style}

    SCRIPT:
    ${script}

    **CINEMATOGRAPHY & PACING INSTRUCTIONS (Shot Breakdown)**:
    - **Scene Purpose**: Determine the main purpose of each scene (Introduction, Crisis, Mystery Reveal).
    - **Visual Rhythm**: Break shots into meaningful sequences. Do not just describe events; create a visual rhythm.
    - **Shot Variety**: Ensure every scene has a variety of shots: Establishing Shot, Medium Shot, Close-up, POV, Overhead Shot, Action Shot, and Emotional Shot.
    - **Emotional Control**: Arrange shots to control viewer emotion and excitement. Use contrast (e.g., a slow, wide shot followed by a fast, close-up shot) to build tension.
    - **Universe Logic**: Maintain the internal rules and physics of the generated universe.

    RULES:
    1. Break the story into shots of approximately 6 seconds each.
    2. Create a new shot for every: Conversation turn, Action, New Character entry, Camera change.
    3. Output Format: Use the exact template below for each shot.
    
    TEMPLATE PER SHOT:
    
    [Shot #]
    First Frame: [THE SOUL OF THE STILL IMAGE. Construct a highly detailed image prompt that tells a complete story. 
       - MUST INCLUDE: Character descriptions (pose, expression, clothing texture), Environment, Action, Lighting, Mood, Time of Day.
       - TECHNICAL DETAILS: Camera Angle (e.g., Low angle, Overhead), Lens (e.g., Wide Angle 24mm, Telephoto 85mm), Composition (Rule of Thirds, Leading lines).
       - ATMOSPHERE: Textures (e.g., wet soil, soft cloth), Depth of Field (bokeh), Atmospheric effects (fog, dust, sunbeams).
       - Make it vivid and cinematic.]
    Environment: [Brief consistency check: Location, Weather, Time, Light Source Direction.]
    Character 1: [Name] - [Visual Consistency Check: Age, Clothes (Colors), Features. MUST BE IDENTICAL to Master Reference.]
    Character 2: [Name] - [Visual Consistency Check: Age, Clothes (Colors), Features. MUST BE IDENTICAL to Master Reference.]
    (Only list VISUAL characters currently in the frame.)
    Style: ${style}
    Action, Expressions and Dialogue: [Describe how the shot progresses from the First Frame.
       - MOVEMENT: Describe character movement, gait, walking style, gestures, and detailed facial micro-expressions.
       - ENVIRONMENT DYNAMICS: Mention what moves in the environment (e.g., leaves rustling in the wind, rain drops hitting the window, magical particles glowing and swirling).
       - DYNAMIC LIGHTING: Mention changes like lights flickering or sunlight breaking through clouds.
       - TECHNICAL: Mention 'cinematic 24fps'.
       - DIALOGUE & SOUND (Strict Rules):
         - **NARRATOR**: If this shot corresponds to Narration, DO NOT write the dialogue. Just visualize the event.
         - **CHARACTERS**: If a visual character speaks, format as: (Name, Voice Type, Manner) "Romanized Bangla Dialogue".
         - **SOUND**: **EVERY SHOT MUST HAVE A SOUND DESCRIPTION**. [Sound: English description of background ambience and SFX].
         ]
    
    Generate the full storyboard now.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
    });
    
    return response.text || "Storyboard generation failed.";
}