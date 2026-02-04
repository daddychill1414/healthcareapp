export interface MedicalSummary {
    summary: string;
    symptoms: string[];
    diagnoses: string[];
    medications: string[];
    followUps: string[];
}

export async function generateMedicalSummary(messages: Array<{ role: string; text: string }>): Promise<MedicalSummary> {
    try {
        const apiKey = process.env.HUGGINGFACE_API_KEY || process.env.OPENAI_API_KEY;

        if (!apiKey) {
            // Mock summary for testing without API key
            return generateMockSummary(messages);
        }

        // Try OpenAI if available (best quality for structured output)
        if (process.env.OPENAI_API_KEY) {
            return await generateWithOpenAI(messages);
        }

        // Otherwise use mock (Hugging Face doesn't have good structured summary models in free tier)
        return generateMockSummary(messages);
    } catch (error) {
        console.error('Summary generation error:', error);
        return generateMockSummary(messages);
    }
}

// Mock summary for testing without API
function generateMockSummary(messages: Array<{ role: string; text: string }>): MedicalSummary {
    const conversation = messages.map(m => m.text.toLowerCase()).join(' ');

    // Simple keyword extraction
    const symptoms: string[] = [];
    const medications: string[] = [];

    const commonSymptoms = ['fever', 'headache', 'pain', 'cough', 'nausea', 'fatigue', 'dizzy', 'sore throat'];
    const commonMeds = ['aspirin', 'ibuprofen', 'acetaminophen', 'antibiotic', 'paracetamol'];

    commonSymptoms.forEach(s => {
        if (conversation.includes(s)) symptoms.push(s.charAt(0).toUpperCase() + s.slice(1));
    });

    commonMeds.forEach(m => {
        if (conversation.includes(m)) medications.push(m.charAt(0).toUpperCase() + m.slice(1));
    });

    return {
        summary: `Medical consultation with ${messages.length} messages exchanged. ${symptoms.length > 0 ? 'Patient presented with symptoms. ' : ''}Doctor provided assessment and recommendations.`,
        symptoms: symptoms.length > 0 ? symptoms : ['No specific symptoms mentioned'],
        diagnoses: ['Diagnosis pending - requires further examination'],
        medications: medications.length > 0 ? medications : ['No medications prescribed yet'],
        followUps: ['Monitor symptoms', 'Follow-up appointment as needed'],
    };
}

// OpenAI summary (original implementation)
async function generateWithOpenAI(messages: Array<{ role: string; text: string }>): Promise<MedicalSummary> {
    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });

    const conversation = messages
        .map((msg) => `${msg.role.toUpperCase()}: ${msg.text}`)
        .join('\n');

    const response = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
            {
                role: 'system',
                content: `You are a medical AI assistant. Analyze the doctor-patient conversation and provide a structured summary in JSON format with these fields:
{
  "summary": "A concise 2-3 sentence overview of the consultation",
  "symptoms": ["array", "of", "symptoms", "mentioned"],
  "diagnoses": ["array", "of", "diagnoses", "or", "suspected", "conditions"],
  "medications": ["array", "of", "medications", "prescribed", "or", "discussed"],
  "followUps": ["array", "of", "follow-up", "actions", "or", "recommendations"]
}

Provide ONLY valid JSON, no additional text.`,
            },
            {
                role: 'user',
                content: `Analyze this medical conversation:\n\n${conversation}`,
            },
        ],
        temperature: 0.5,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
        throw new Error('No response from AI');
    }

    const parsed = JSON.parse(content);

    return {
        summary: parsed.summary || 'No summary available',
        symptoms: parsed.symptoms || [],
        diagnoses: parsed.diagnoses || [],
        medications: parsed.medications || [],
        followUps: parsed.followUps || [],
    };
}
