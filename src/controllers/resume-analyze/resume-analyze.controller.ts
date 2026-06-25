import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ResumeAnalyzeService } from '../../services/resume-analyze/resume-analyze.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@ApiTags('Resume Analyze')
@ApiBearerAuth('JWT-auth')
@Controller('resume-analyze')
export class ResumeAnalyzeController {
  constructor(
    private readonly resumeAnalyzeService: ResumeAnalyzeService,
  ) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload and analyze a PDF resume',
    description:
      'Uploads a resume PDF to storage, saves the metadata, requests a structured review from the AI analyzer, and returns the ATS score and detailed feedback.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'The PDF resume file to analyze',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'The resume was analyzed successfully.',
    schema: {
      type: 'object',
      properties: {
        atsScore: {
          type: 'integer',
          example: 85,
        },
        feedback: {
          type: 'object',
          properties: {
            keywords: {
              type: 'array',
              items: { type: 'string' },
              example: ['Kubernetes', 'CI/CD', 'Docker'],
            },
            formatingTips: {
              type: 'array',
              items: { type: 'string' },
              example: ['Avoid multi-column layouts', 'Use clean fonts'],
            },
            rewrites: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string', example: 'Fixed bugs.' },
                  suggested: {
                    type: 'string',
                    example:
                      'Resolved critical bugs reducing platform downtime by 15%.',
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  async uploadAndAnalyze(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('sub') userId: number,
  ) {
    if (!file) {
      throw new BadRequestException('Resume PDF file is required');
    }
    return this.resumeAnalyzeService.analyzeUserResume(userId, file);
  }
}
