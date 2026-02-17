import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { ChatModule } from "./chat/chat.module";
import { MessageModule } from "./message/message.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PrismaService } from "./prisma/prisma.service";
import { UserModule } from "./user/user.module";

@Module({
  imports: [AuthModule, UserModule, ChatModule, MessageModule, PrismaModule],
  providers: [PrismaService],
})
export class AppModule {}
