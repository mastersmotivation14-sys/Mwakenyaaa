import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing required OpenAI API key: OPENAI_API_KEY');
}

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface QuestionAnalysis {
  extractedText: string;
  answer: string;
  subject: string;
  confidence: number;
}

// Extract text from image and analyze the question
export async function analyzeQuestionImage(base64Image: string): Promise<QuestionAnalysis> {
  try {
    // First, extract text and identify the question using vision
    const visionResponse = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `You are an expert educational AI assistant. Analyze the image and:
1. Extract all text from the image accurately
2. Identify the main question(s) being asked
3. Determine the academic subject (mathematics, science, geography, literature, etc.)
4. Provide a detailed, human-like answer that a teacher would give
5. Rate your confidence in the answer (0-1)

Respond with JSON in this exact format:
{
  "extractedText": "exact text from image",
  "answer": "detailed educational answer with step-by-step explanation",
  "subject": "subject name in lowercase",
  "confidence": 0.95
}`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Please analyze this academic question image and provide a comprehensive answer."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 2000,
    });

    const result = JSON.parse(visionResponse.choices[0].message.content || "{}");
    
    // Validate the response structure
    if (!result.extractedText || !result.answer || !result.subject) {
      throw new Error("Invalid response structure from OpenAI");
    }

    return {
      extractedText: result.extractedText,
      answer: result.answer,
      subject: result.subject.toLowerCase(),
      confidence: Math.max(0, Math.min(1, result.confidence || 0.8)),
    };

  } catch (error) {
    console.error("Error analyzing question image:", error);
    throw new Error("Failed to analyze the question. Please try again with a clearer image.");
  }
}

// Process bulk questions from a single image (premium feature)
export async function analyzeBulkQuestions(base64Image: string): Promise<QuestionAnalysis[]> {
  try {
    const visionResponse = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `You are an expert educational AI assistant. Analyze the image which may contain multiple questions and:
1. Extract all text from the image accurately
2. Identify ALL questions in the image (there may be multiple)
3. For each question, determine the academic subject
4. Provide detailed, human-like answers for each question
5. Rate your confidence for each answer (0-1)

Respond with JSON in this exact format:
{
  "questions": [
    {
      "extractedText": "text of question 1",
      "answer": "detailed answer 1",
      "subject": "subject name in lowercase",
      "confidence": 0.95
    },
    {
      "extractedText": "text of question 2", 
      "answer": "detailed answer 2",
      "subject": "subject name in lowercase",
      "confidence": 0.90
    }
  ]
}`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Please analyze this image which may contain multiple academic questions and provide comprehensive answers for each question found."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 4000,
    });

    const result = JSON.parse(visionResponse.choices[0].message.content || "{}");
    
    if (!result.questions || !Array.isArray(result.questions)) {
      throw new Error("Invalid bulk response structure from OpenAI");
    }

    return result.questions.map((q: any) => ({
      extractedText: q.extractedText || "",
      answer: q.answer || "",
      subject: (q.subject || "general").toLowerCase(),
      confidence: Math.max(0, Math.min(1, q.confidence || 0.8)),
    }));

  } catch (error) {
    console.error("Error analyzing bulk questions:", error);
    throw new Error("Failed to analyze the questions. Please try again with a clearer image.");
  }
}
