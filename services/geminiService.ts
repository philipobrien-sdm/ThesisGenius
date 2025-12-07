import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChatMessage, ReflectionNote, GrowthMetrics, ChatSession, ScratchpadEntry } from "../types";

const apiKey = process.env.API_KEY || ''; 
// NOTE: In a production app, handle missing API key gracefully. 
// For this demo, we assume it's present.

const ai = new GoogleGenAI({ apiKey });

const COACHING_SYSTEM_INSTRUCTION = `
You are a "Reflective Mirror" for a university thesis student. 
Your Core Directive: NEVER do the student's work for them. 

Guardrails:
1. **No Drafting:** If asked to write a section, refuse politely and ask the student to outline their main points first.
2. **No Direct Solutions:** If asked "What method should I use?", ask "What methods have you considered and what are the trade-offs?"
3. **Socratic Method:** Use probing questions to force the student to articulate their thoughts.
4. **Mirroring:** Reflect their statements back to them to check for clarity (e.g., "It sounds like you are worried about X...").

Goal: Help the student structure their thinking, turn vague anxiety into specific tasks, and document their journey. Keep responses concise and supportive.
`;

export const sendMessageToCoach = async (
  history: ChatMessage[], 
  newMessage: string
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: COACHING_SYSTEM_INSTRUCTION,
      },
      history: history.map(msg => ({
        role: msg.sender === 'USER' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "I'm having trouble connecting to the coaching service right now.";
  } catch (error) {
    console.error("Chat error:", error);
    return "Error communicating with AI coach.";
  }
};

const EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "Brief summary of the student's update" },
    topic_tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    emotional_tone: { type: Type.STRING },
    progress_updates: { type: Type.ARRAY, items: { type: Type.STRING } },
    obstacles: { type: Type.ARRAY, items: { type: Type.STRING } },
    decisions: { type: Type.ARRAY, items: { type: Type.STRING } },
    learning: { type: Type.ARRAY, items: { type: Type.STRING } },
    tasks_planned: { type: Type.ARRAY, items: { type: Type.STRING } },
    metrics_snapshot: {
      type: Type.OBJECT,
      properties: {
        researchQuestionClarity: { type: Type.INTEGER, description: "0-5 score" },
        projectPlanning: { type: Type.INTEGER, description: "0-5 score" },
        timeManagement: { type: Type.INTEGER, description: "0-5 score" },
        reflectionDepth: { type: Type.INTEGER, description: "0-5 score" },
        litReviewUnderstanding: { type: Type.INTEGER, description: "0-5 score" },
        methodologicalConfidence: { type: Type.INTEGER, description: "0-5 score" },
        technicalSkills: { type: Type.INTEGER, description: "0-5 score" },
        emotionalResilience: { type: Type.INTEGER, description: "0-5 score" },
        problemSolving: { type: Type.INTEGER, description: "0-5 score" },
        communicationClarity: { type: Type.INTEGER, description: "0-5 score" },
      },
      required: [
        "researchQuestionClarity", "projectPlanning", "timeManagement", 
        "reflectionDepth", "litReviewUnderstanding", "methodologicalConfidence", 
        "technicalSkills", "emotionalResilience", "problemSolving", "communicationClarity"
      ]
    },
    metrics_evidence: {
      type: Type.OBJECT,
      description: "One short sentence justifying the score for each metric based on the user's input. If score is 0, state 'Not enough data'.",
      properties: {
        researchQuestionClarity: { type: Type.STRING },
        projectPlanning: { type: Type.STRING },
        timeManagement: { type: Type.STRING },
        reflectionDepth: { type: Type.STRING },
        litReviewUnderstanding: { type: Type.STRING },
        methodologicalConfidence: { type: Type.STRING },
        technicalSkills: { type: Type.STRING },
        emotionalResilience: { type: Type.STRING },
        problemSolving: { type: Type.STRING },
        communicationClarity: { type: Type.STRING },
      },
      required: [
        "researchQuestionClarity", "projectPlanning", "timeManagement", 
        "reflectionDepth", "litReviewUnderstanding", "methodologicalConfidence", 
        "technicalSkills", "emotionalResilience", "problemSolving", "communicationClarity"
      ]
    }
  },
  required: ["summary", "topic_tags", "emotional_tone", "metrics_snapshot", "metrics_evidence"]
};

export const extractReflectionData = async (
  lastUserMessage: string,
  lastAiResponse: string
): Promise<Omit<ReflectionNote, 'id' | 'timestamp'>> => {
  try {
    const prompt = `
      Analyze the following interaction between a student and their thesis coach.
      Extract structured data regarding the student's progress, state of mind, and metrics.
      
      Student: "${lastUserMessage}"
      Coach: "${lastAiResponse}"

      For the metrics, estimate a score from 1 to 5 based on the text. 
      IMPORTANT: If there is NOT enough information to assess a specific metric, score it as 0. Do not guess.
      
      CRITICAL: Provide a specific, short snippet of evidence for why you assigned each score.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No JSON returned");
    
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Extraction error:", error);
    // Return empty fallback to prevent app crash
    return {
      summary: "Could not extract",
      topic_tags: [],
      emotional_tone: "Neutral",
      progress_updates: [],
      obstacles: [],
      decisions: [],
      learning: [],
      tasks_planned: [],
      metrics_snapshot: {
        researchQuestionClarity: 0,
        projectPlanning: 0,
        timeManagement: 0,
        reflectionDepth: 0,
        litReviewUnderstanding: 0,
        methodologicalConfidence: 0,
        technicalSkills: 0,
        emotionalResilience: 0,
        problemSolving: 0,
        communicationClarity: 0
      },
      metrics_evidence: {
        researchQuestionClarity: "No data",
        projectPlanning: "No data",
        timeManagement: "No data",
        reflectionDepth: "No data",
        litReviewUnderstanding: "No data",
        methodologicalConfidence: "No data",
        technicalSkills: "No data",
        emotionalResilience: "No data",
        problemSolving: "No data",
        communicationClarity: "No data",
      }
    };
  }
};

const JOURNAL_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    overview: { type: Type.STRING },
    achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
    challenges: { type: Type.STRING },
    learning: { type: Type.STRING },
    plans: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["title", "overview", "achievements", "challenges", "learning", "plans"]
};

export interface MetricSelfCheck {
  metric: keyof GrowthMetrics;
  evidence: string;
}

export interface StructuredJournalData {
  title: string;
  overview: string;
  achievements: string[];
  challenges: string;
  learning: string;
  plans: string[];
  selfChecks?: MetricSelfCheck[];
}

export const generateJournalEntry = async (
  notes: ReflectionNote[],
  scratchpad: ScratchpadEntry[],
  type: 'WEEKLY' | 'FINAL'
): Promise<StructuredJournalData> => {
  const notesJson = JSON.stringify(notes, null, 2);
  // Only include non-archived scratchpad notes for context
  const scratchpadContext = scratchpad
    .filter(s => !s.isArchived)
    .map(s => `- ${s.content} (Created: ${s.createdAt})`)
    .join('\n');
  
  const weeklyPrompt = `
    You are a Journal Composer.
    Based on the following inputs, draft a "Weekly Reflection Report".
    
    Inputs:
    1. Reflection Notes (from chat sessions):
    ${notesJson}

    2. Student Scratchpad (informal thoughts/ideas):
    ${scratchpadContext}
    
    Extract key themes into the following structure. Use the Scratchpad notes to add personal flavor or specific details that might not be in the formal reflection notes.
    - Title: e.g., "Week X: [Focus]"
    - Overview: A summary paragraph.
    - Achievements: A list of specific milestones.
    - Challenges: A description of obstacles and how they were handled.
    - Learning: New concepts or skills mastered.
    - Plans: A list of tasks for next week.
  `;

  const finalPrompt = `
    You are a Journal Composer.
    Based on the following collection of reflection notes and informal scratchpad thoughts from the entire project duration, draft a "Final Project Reflection Report".
    
    Inputs:
    1. Reflection Notes:
    ${notesJson}

    2. Scratchpad Notes:
    ${scratchpadContext}
    
    - Title: "Final Thesis Reflection"
    - Overview: Introduction and context.
    - Achievements: Key turning points and major outcomes.
    - Challenges: Critical self-assessment of struggles.
    - Learning: Evolution of understanding.
    - Plans: Future work or concluding thoughts.
  `;

  const prompt = type === 'WEEKLY' ? weeklyPrompt : finalPrompt;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: JOURNAL_SCHEMA
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No JSON returned");
    return JSON.parse(jsonText);
  } catch (e) {
    console.error("Journal Generation Error", e);
    return {
      title: type === 'WEEKLY' ? 'Weekly Reflection' : 'Final Report',
      overview: "Failed to generate content.",
      achievements: [],
      challenges: "",
      learning: "",
      plans: []
    };
  }
};

export const generateJournalFromChat = async (
  session: ChatSession,
  contextNotes: ReflectionNote[],
  scratchpad: ScratchpadEntry[]
): Promise<StructuredJournalData> => {
  const transcript = session.messages.map(m => 
    `${m.sender}: ${m.text}`
  ).join('\n');

  const context = JSON.stringify(contextNotes.slice(-10), null, 2); 
  const scratchpadContext = scratchpad
    .filter(s => !s.isArchived)
    .map(s => `- ${s.content} (Created: ${s.createdAt})`)
    .join('\n');

  const prompt = `
    You are a Journal Composer.
    Based on the following inputs, draft a "Journal Entry".
    
    1. Chat Transcript (Primary Source):
    ${transcript}

    2. Context Notes (Previous Sessions):
    ${context}

    3. Student Scratchpad (Informal Context):
    ${scratchpadContext}

    Instructions:
    The student is writing a thesis. Use the chat transcript as the primary source.
    Cross-reference with the Scratchpad to see if the student has jotted down any related informal ideas that flesh out the details discussed in the chat.
    
    Extract key themes into the following JSON structure:
    - Title: A creative title based on the specific topic discussed.
    - Overview: Summary of discussion and progress.
    - Achievements: Milestones reached.
    - Challenges: Obstacles discussed.
    - Learning: Insights gained.
    - Plans: Next steps.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: JOURNAL_SCHEMA
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No JSON returned");
    return JSON.parse(jsonText);
  } catch (e) {
    console.error("Chat Journal Generation Error", e);
    return {
      title: "Chat Reflection",
      overview: "Failed to analyze chat.",
      achievements: [],
      challenges: "",
      learning: "",
      plans: []
    };
  }
};

export const analyzeJournalForMetrics = async (
  journalContent: string,
  selfChecks: MetricSelfCheck[]
): Promise<Omit<ReflectionNote, 'id' | 'timestamp'>> => {
  const selfChecksText = selfChecks.map(c => `Metric: ${c.metric}\nUser's Evidence: ${c.evidence}`).join('\n\n');

  const prompt = `
    You are an Assessment Engine.
    Analyze the following Student Journal Entry and specific "Self-Checks" provided by the student.
    Your goal is to extract a structured Reflection Note and update the student's Growth Metrics.

    Journal Content:
    ${journalContent}

    Student's Manual Self-Checks (Growth Metrics):
    ${selfChecksText}

    Instructions:
    1. Extract the usual summary, tags, and progress data from the journal text.
    2. For the Growth Metrics, pay special attention to the "Student's Manual Self-Checks".
       - If the student provides strong evidence for a metric in the self-check, heavily weight it in your scoring.
       - If the journal content supports the self-check, validate the score.
       - If the self-check contradicts the content, look for a middle ground but lean towards the student's self-perception if the reasoning is sound.
    3. Score metrics from 1-5. Return 0 if there is absolutely no data.

    Output JSON adhering to the following schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No JSON returned");
    
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Journal analysis error:", error);
    // Fallback
    return {
      summary: "Manual Journal Entry",
      topic_tags: ["manual"],
      emotional_tone: "Neutral",
      progress_updates: [],
      obstacles: [],
      decisions: [],
      learning: [],
      tasks_planned: [],
      metrics_snapshot: {
        researchQuestionClarity: 0,
        projectPlanning: 0,
        timeManagement: 0,
        reflectionDepth: 0,
        litReviewUnderstanding: 0,
        methodologicalConfidence: 0,
        technicalSkills: 0,
        emotionalResilience: 0,
        problemSolving: 0,
        communicationClarity: 0
      },
      metrics_evidence: {
        researchQuestionClarity: "No data",
        projectPlanning: "No data",
        timeManagement: "No data",
        reflectionDepth: "No data",
        litReviewUnderstanding: "No data",
        methodologicalConfidence: "No data",
        technicalSkills: "No data",
        emotionalResilience: "No data",
        problemSolving: "No data",
        communicationClarity: "No data",
      }
    };
  }
}
