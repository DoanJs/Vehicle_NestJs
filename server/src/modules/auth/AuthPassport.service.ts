import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as Crypto from 'crypto-js';
import { Request, Response } from 'express';
import { JwtPayload, SignOptions } from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { UserEntity } from '../user/entities/user.entity';
import { buildPermissionsFromRoles } from './authorization/rbac.helper';
import { Role } from './authorization/role.enum';
import { AccessTokenType } from './authentication/type/accessToken.type';

@Injectable()
export class AuthPassportService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private jwtService: JwtService,
  ) {}

  async validateLogin(email: string, password: string): Promise<any> {
    const account = await this.userRepository.findOne({
      where: { email },
    });

    if (!account) {
      throw new UnauthorizedException('Tài khoản không tồn tại!');
    }
    if (Crypto.SHA512(password).toString() != account.password) {
      throw new UnauthorizedException('Mật khẩu không chính xác!');
    }
    return account;
  }

  async validateRegister(email: string, password: string): Promise<any> {
    const account = await this.userRepository.findOne({
      where: { email },
    });
    if (account) {
      throw new UnauthorizedException('Tài khoản này đã tồn tại!');
    }
    return { email, password };
  }

  async login(req: Request, res: Response): Promise<AccessTokenType> {
    const account = req.user as UserEntity;

    const roles: Role[] = [account.role]; // 👈 convert sang array
    const permissions = buildPermissionsFromRoles(roles);

    const payload = {
      id: account.id,
      email: account.email,
      role: account.role,
      position: account.position,
      roles, //chổ này phòng sau này có nhóm role
      permissions,
    };

    const access_token = this.jwtService.sign(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
      secret: process.env.JWT_ACCESS_SECRET as string,
    });

    const refresh_token = this.jwtService.sign(payload, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
      secret: process.env.JWT_REFRESH_SECRET as string,
    });

    res.cookie(process.env.JWT_REFRESH_COOKIE_NAME as string, refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/refresh_token',
    });

    return {
      access_token,
      user: {
        id: account.id,
        email: account.email,
        fullName: account.fullName,
        role: account.role,
        position: account.position,
        shortName: account.shortName,
        phone: account.phone,
        avatar: account.avatar,
        birth: account.birth,
      },
    };
  }

  async register(req: Request) {
    const { email, password, role, position } = req.body;
    const hashPassword = Crypto.SHA512(password).toString();
    const newAccount = this.userRepository.create({
      email,
      password: hashPassword,
      role: role,
      position: position,
    });
    await this.userRepository.save(newAccount);
    return newAccount;
  }

  async refresh_token(req: Request, res: Response): Promise<AccessTokenType> {
    const cookieName = process.env.JWT_REFRESH_COOKIE_NAME as string;

    const refreshToken = req.cookies?.[cookieName];

    if (!refreshToken) {
      throw new UnauthorizedException('refresh token not exist!');
    }

    try {
      const decodedUser = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET as string,
      }) as JwtPayload;

      const existingUser = await this.userRepository.findOne({
        where: { email: decodedUser.email },
      });

      if (!existingUser) {
        throw new UnauthorizedException('Account not exist in Database!');
      }

      const roles: Role[] = [existingUser.role];
      const permissions = buildPermissionsFromRoles(roles);

      const payload = {
        id: existingUser.id,
        email: existingUser.email,
        role: existingUser.role,
        position: existingUser.position,
        roles,
        permissions,
      };

      const newAccessToken = this.jwtService.sign(payload, {
        expiresIn: process.env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
        secret: process.env.JWT_ACCESS_SECRET as string,
      });

      const newRefreshToken = this.jwtService.sign(payload, {
        expiresIn: process.env
          .JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
        secret: process.env.JWT_REFRESH_SECRET as string,
      });

      res.cookie(cookieName, newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/refresh_token',
      });

      return {
        access_token: newAccessToken,
        user: {
          id: existingUser.id,
          email: existingUser.email,
          fullName: existingUser.fullName,
          role: existingUser.role,
          position: existingUser.position,
          shortName: existingUser.shortName,
          phone: existingUser.phone,
          avatar: existingUser.avatar,
          birth: existingUser.birth,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Refresh token not valid!');
    }
  }

  async logout(req: any, res: Response): Promise<boolean> {
    res.clearCookie(process.env.JWT_REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/refresh_token',
    });

    return true;
  }

  // async getAccountLogin(AccountID: number): Promise<Account> {
  //   const account = await this.userRepository.query(
  //     SP_GET_DATA('Accounts', `'AccountID = ${AccountID}'`, 'AccountID', 0, 0),
  //   );
  //   return account;
  // }
}
