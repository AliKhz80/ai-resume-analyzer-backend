import { BadRequestException, Injectable } from '@nestjs/common';
import { UserResumeRepository } from '../../repositories/user-resume-repository';
import { ResumeAnalyzeRepository } from '../../repositories/resume-analyze-repository';
import { S3Service } from '../../shared/s3-cloud/s3-service';
import { AiAnalysisService } from '../../shared/ai/ai-analysis-service';

@Injectable()
export class ResumeAnalyzeService {
  constructor(
    private readonly userResumeRepository: UserResumeRepository,
    private readonly resumeAnalyzeRepository: ResumeAnalyzeRepository,
    private readonly s3Service: S3Service,
    private readonly aiAnalysisService: AiAnalysisService
  ) {}

  /**
   * Uploads, analyzes, and saves a user resume.
   * @param userId The ID of the authenticated user
   * @param file The uploaded Multer file object
   */
  async analyzeUserResume(userId: number, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Resume file is required');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF resumes are supported');
    }

    //Call AI Analysis service to scan the PDF
    const prompt = `
      You are an expert ATS (Applicant Tracking System) optimizer and professional resume reviewer.
      Analyze the uploaded resume and evaluate it carefully.
      Compare it against general industry standards.
      Structure your assessment to provide:
      1. An overall ATS optimization score out of 100.
      2. Missing or underutilized keywords.
      3. Actionable design, formatting, or parsing tips.
      4. Specific examples of bullet point rewrites matching weak original ones with action-oriented and metric-driven ones.
    `;

    const aiResponse = await this.aiAnalysisService.analyzePdf(
      file.buffer,
      prompt
    );

    //Upload the file to S3/MinIO
    const resumeUrl = await this.s3Service.uploadFile(file);

    //Save the UserResume record in the database
    const userResume = await this.userResumeRepository.create({
      resumeUrl,
      fileName: file.originalname,
      user: {
        connect: { id: userId },
      },
    });

    //Save the ResumeAnalyze record in the database
    const analysisRecord = await this.resumeAnalyzeRepository.create({
      atsScore: aiResponse.atsScore,
      feedback: aiResponse.feedback,
      user: {
        connect: { id: userId },
      },
      userResume: {
        connect: { id: userResume.id },
      },
    });

    //Return only the requested formatted data { atsScore, feedback }
    return {
      atsScore: analysisRecord.atsScore,
      feedback: analysisRecord.feedback,
    };
  }
}
