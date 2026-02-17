import { Body, Controller, Get, Headers, Ip, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginBodyDto } from "./dto/login.dto";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("login")
  async login(
    @Body() loginBody: LoginBodyDto,
    @Ip() ipAddress: string,
    @Headers("user-agent") userAgent: string,
  ) {
    const token = await this.authService.login(
      loginBody.email,
      loginBody.password,
      ipAddress,
      userAgent,
    );

    return {
      token,
    };
  }

  @Get("logout")
  logout() {}

  @Get("account")
  findAccount() {}
}
