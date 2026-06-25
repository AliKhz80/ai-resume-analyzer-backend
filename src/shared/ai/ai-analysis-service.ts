import { BadRequestException, Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';
import { GEMINI_API_KEY } from '../../main';
import { GeminiModel } from './ai-models';
import { retryExponentialBackoff } from '../functions/retry-exponential-back-off';

@Injectable()
export class AiAnalysisService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }

  /**
   * Analyzes a PDF buffer with a given prompt and returns structured data.
   * Utilizes central retryExponentialBackoff utility for transient 503/429 errors.
   */
  async analyzePdf(pdfBuffer: Buffer, userPrompt: string) {
    // 1. Convert the PDF buffer to a base64 inline data object
    const pdfPart = {
      inlineData: {
        data: pdfBuffer.toString('base64'),
        mimeType: 'application/pdf',
      },
    };

    // 2. Define the exact Gemini schema structure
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
                'Critical missing or underutilized industry keywords.',
              items: { type: Type.STRING },
            },
            formatingTips: {
              type: Type.ARRAY,
              description: 'Actionable design or layout suggestions.',
              items: { type: Type.STRING },
            },
            rewrites: {
              type: Type.ARRAY,
              description:
                'Original weak bullet point paired with its optimized rewrite.',
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  suggested: { type: Type.STRING },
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

    // 3. Execute with your backoff utility
    const response = await retryExponentialBackoff({
      logLabel: 'GeminiAnalysis',
      maxRetries: 4,
      minDelayMs: 1000,
      maxDelayMs: 10000, // Caps delay at 10 seconds
      throwErr: true, // Ensures it throws InternalServerErrorException if all retries fail

      // Filter out client-side errors so we only retry transient server overloads
      ignoreRetry: (error: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
        const statusCode = error.status || error.code;
        // Don't retry if it's a structural bad request (400) or unauthorized (401)
        return statusCode === 400 || statusCode === 401;
      },

      callback: () =>
        this.ai.models.generateContent({
          model: GeminiModel.GEMINI_2_5_FLASH,
          contents: [pdfPart, userPrompt],
          config: {
            responseMimeType: 'application/json',
            responseSchema: analysisSchema,
            temperature: 0.1,
          },
        }),
    });

    // 4. Parse response safely
    if (response?.text) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return JSON.parse(response.text);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (parseError) {
        throw new BadRequestException(
          'Model returned invalid structural JSON layout.'
        );
      }
    }

    throw new BadRequestException('No text returned from the model.');
  }
}
