import { BadRequestException, Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../../../main';
import { GeminiModel } from './ai-models';

@Injectable()
export class AiAnalysisService {
  private ai: GoogleGenAI;

  constructor() {
    // Initializes the SDK using the GEMINI_API_KEY environment variable automatically
    this.ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }

  /**
   * Analyzes a PDF buffer with a given prompt and returns structured data
   * @param pdfBuffer The Buffer of the uploaded PDF file
   * @param userPrompt The instruction for the AI
   */
  async analyzePdf(pdfBuffer: Buffer, userPrompt: string) {
    try {
      // 1. Convert the PDF buffer to a base64 inline data object
      const pdfPart = {
        inlineData: {
          data: pdfBuffer.toString('base64'),
          mimeType: 'application/pdf',
        },
      };

      // 2. Define the exact structure you want back
      const analysisSchema = {
        type: Type.OBJECT,
        properties: {
          atsScore: {
            type: Type.INTEGER,
            description: 'The overall ATS optimization score out of 100.',
          },
          feedback: {
            type: Type.OBJECT,
            description: 'Granular breakdown of resume optimization.',
            properties: {
              keywords: {
                type: Type.ARRAY,
                description:
                  'Critical missing or underutilized industry keywords that match target roles.',
                items: {
                  type: Type.STRING,
                },
              },
              formatingTips: {
                type: Type.ARRAY,
                description:
                  'Actionable design, structural, layout, or parser compatibility suggestion.',
                items: {
                  type: Type.STRING,
                },
              },
              rewrites: {
                type: Type.ARRAY,
                description:
                  'Specific examples showing an original weak bullet point paired with its optimized, impact-driven rewrite.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: {
                      type: Type.STRING,
                      description:
                        'The original line extracted from the resume.',
                    },
                    suggested: {
                      type: Type.STRING,
                      description:
                        'The rewritten action-oriented and metric-driven bullet point.',
                    },
                  },
                  required: ['original', 'suggested'],
                },
              },
            },
            required: ['keywords', 'formatingTips', 'rewrites'],
          },
        },
        required: ['atsScore', 'feedback'],
      };

      // 3. Call the Gemini 3.5 Flash model
      const response = await this.ai.models.generateContent({
        model: GeminiModel.GEMINI_3_5_FLASH,
        contents: [pdfPart, userPrompt],
        config: {
          // Enforce JSON output matching your schema
          responseMimeType: 'application/json',
          responseSchema: analysisSchema,
          // Low temperature ensures more factual, consistent analysis
          temperature: 0.1,
        },
      });

      // 4. Parse and return the guaranteed JSON response
      if (response.text) {
        return JSON.parse(response.text);
      }

      throw new Error('No text returned from the model.');
    } catch (error) {
      console.error('Gemini Analysis Error:', error);
      throw new BadRequestException(
        `Failed to analyze document: ${error.message}`
      );
    }
  }
}
