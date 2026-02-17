import { IsDefined, IsEmail, IsStrongPassword } from "class-validator";

export class LoginBodyDto {
  @IsDefined()
  @IsEmail({ domain_specific_validation: true })
  email: string;

  @IsDefined()
  @IsStrongPassword()
  password: string;
}
