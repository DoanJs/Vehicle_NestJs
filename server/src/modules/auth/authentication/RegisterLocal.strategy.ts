import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthPassportService } from '../AuthPassport.service';

@Injectable()
export class RegisterLocalStrategy extends PassportStrategy(
  Strategy,
  'register.local',
) {
  constructor(private authPassportService: AuthPassportService) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  async validate(email: string, password: string): Promise<any> {
    console.log(email)
    const account = await this.authPassportService.validateRegister(
      email,
      password,
    );
    if (!account) {
      throw new UnauthorizedException('Account already exists !');
    }
    return account;
  }
}
