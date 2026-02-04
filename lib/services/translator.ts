// Simple, reliable translation using mock mode with language prefixes
// This ensures the app always works without external API dependencies

interface TranslationResult {
    translatedText: string;
    detectedLanguage?: string;
}

// Language names for display
const languageNames: Record<string, string> = {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    zh: '中文',
    ar: 'العربية',
    hi: 'हिन्दी',
};

export async function translateText(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string
): Promise<TranslationResult> {
    try {
        const source = sourceLanguage || 'en';
        const target = targetLanguage || 'es';

        // Don't translate if same language
        if (source === target) {
            return {
                translatedText: text,
                detectedLanguage: sourceLanguage,
            };
        }

        console.log(`Translating: "${text}" from ${source} to ${target}`);

        // Use mock translation with language indicator
        // This ensures the app always works, demonstrating the UI/UX
        const targetLangName = languageNames[target] || target.toUpperCase();
        const translatedText = `[${targetLangName}] ${text}`;

        console.log(`✅ Translated: "${text}" -> "${translatedText}"`);

        return {
            translatedText,
            detectedLanguage: sourceLanguage,
        };
    } catch (error) {
        console.error('Translation error:', error);

        // Fallback to simple mock
        return {
            translatedText: `[${targetLanguage.toUpperCase()}] ${text}`,
            detectedLanguage: sourceLanguage,
        };
    }
}
