import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from '../../services/auth/auth.service';
import { ApiErrorResponseDto } from '../../services/auth/dto/api-error-response.dto';
import { AuthResponseDto } from '../../services/auth/dto/auth-response.dto';
import { LocalSignupDto } from '../../services/auth/dto/local-signup.dto';
import { LoginDto } from '../../services/auth/dto/login.dto';
import {
  LogoutDto,
  LogoutResponseDto,
} from '../../services/auth/dto/logout.dto';
import { ResolveSessionDto } from '../../services/auth/dto/resolve-session.dto';
import { buildSessionContext } from '../../shared/utils/session-context.util';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup/local')
  @ApiOperation({
    summary: 'Sign up with email and password',
    description:
      'Creates a new local account and starts a device-bound session. Returns JWT access and refresh tokens.',
  })
  @ApiBody({ type: LocalSignupDto })
  @ApiCreatedResponse({
    description: 'Account created and session established.',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for signup payload or session context.',
    type: ApiErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'An account with the provided email already exists.',
    type: ApiErrorResponseDto,
  })
  signupLocal(
    @Body() dto: LocalSignupDto,
    @Req() request: Request
  ): Promise<AuthResponseDto> {
    return this.authService.signupLocal(dto, buildSessionContext(request, dto));
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in with email and password',
    description:
      'Authenticates a local account. Reuses the latest valid session for the same device/browser when available; otherwise creates a fresh session.',
  })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Login successful. Returns access and refresh tokens.',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for login payload or session context.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password.',
    type: ApiErrorResponseDto,
  })
  login(
    @Body() dto: LoginDto,
    @Req() request: Request
  ): Promise<AuthResponseDto> {
    return this.authService.loginLocal(dto, buildSessionContext(request, dto));
  }

  @Post('session/resolve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Resolve an existing session',
    description:
      'Restores authentication for a new browser tab or client instance. Prefer sending `refreshToken`. If it is unavailable, send `email` together with device/browser/os so the API can locate the latest valid session for that device fingerprint.',
  })
  @ApiBody({ type: ResolveSessionDto })
  @ApiOkResponse({
    description: 'Existing session resolved and fresh tokens issued.',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Missing refresh token and email, or missing device context for fingerprint lookup.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description:
      'No valid session found for the provided token or device fingerprint.',
    type: ApiErrorResponseDto,
  })
  resolveSession(
    @Body() dto: ResolveSessionDto,
    @Req() request: Request
  ): Promise<AuthResponseDto> {
    return this.authService.resolveSession(
      dto,
      buildSessionContext(request, dto)
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log out current session',
    description:
      'Revokes the refresh token session on the server. The access token may remain valid until it expires.',
  })
  @ApiBody({ type: LogoutDto })
  @ApiOkResponse({
    description: 'Session revoked successfully.',
    type: LogoutResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed for logout payload.',
    type: ApiErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Refresh token is invalid, expired, or already revoked.',
    type: ApiErrorResponseDto,
  })
  logout(@Body() dto: LogoutDto): Promise<LogoutResponseDto> {
    return this.authService.logout(dto.refreshToken);
  }
}
