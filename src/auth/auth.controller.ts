import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private usersService: UsersService) {}

 @Post('register')
async register(@Body() body: { username: string; password: string }) {
  try {
    return await this.usersService.createUser(body.username, body.password);
  } catch (err: any) {
    console.error('REGISTER ERROR:', err);
    return { debug: err.message, code: err.code, sqlMessage: err.sqlMessage };
  }

  }

  @Post('login')
  async login(@Body() body: { username: string; password: string }) {
    const userr = await this.authService.validateUser(body.username, body.password);
    if (!userr) return { error: 'Invalid credentials' };
    return this.authService.login(userr);
  }

  @Post('logout')
  async logout(@Body() body: { userId: number }) {
    return this.authService.logout(body.userId);
  }

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refreshTokens(body.refreshToken);
  }
}