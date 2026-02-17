import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import argon2 from "argon2";
import { PrismaService } from "src/prisma/prisma.service";

import { Prisma } from "src/prisma/.generated/client";

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  /**
   * Authenticates a user, creating an account if one does not already exist.
   *
   * @param email - The user's email address.
   * @param password - The user's password.
   * @param ipAddress - The IP address of the client making the request.
   * @param userAgent - The user agent string of the client's browser or application.
   * @returns A promise that resolves to a session token string.
   * @throws When password is invalid
   */
  async login(
    email: string,
    password: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<string> {
    const existingAccount = await this.prisma.account.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        password: true,
      },
    });

    if (existingAccount) {
      const doesPasswordMatch = await argon2.verify(
        existingAccount.password,
        password,
      );

      if (!doesPasswordMatch) {
        throw new UnauthorizedException("Password didn't match");
      }

      const { token } = await this.prisma.session.create({
        data: {
          ipAddress,
          userAgent,
          accountId: existingAccount.id,
        },
        select: {
          token: true,
        },
      });

      return token;
    }

    const hashedPassword = await argon2.hash(password);

    const { token } = await this.prisma.session.create({
      data: {
        ipAddress,
        userAgent,
        account: {
          create: {
            email,
            password: hashedPassword,
          },
        },
      },
      select: {
        token: true,
      },
    });

    return token;
  }

  /**
   * Invalidates the given session token, logging the user out.
   *
   * @param token - The session token to invalidate.
   */
  async logout(token: string): Promise<void> {
    await this.prisma.session.delete({
      where: {
        token,
      },
      select: {},
    });
  }

  /**
   * Retrieves the account associated with the given session token.
   *
   * @param token - The session token of the authenticated user.
   * @returns A promise that resolves to the account object, excluding the password field.
   */
  async findAccount(
    token: string,
  ): Promise<Prisma.AccountGetPayload<{ omit: { password: true } }>> {
    const session = await this.prisma.session.findUnique({
      where: {
        token,
      },
      select: {
        account: {
          omit: {
            password: true,
          },
        },
      },
    });

    if (!session) {
      throw new NotFoundException("Account not found");
    }

    return session.account;
  }
}
