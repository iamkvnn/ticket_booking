import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'customer@booking.local',
    description: 'Email của người dùng',
  })
  @IsEmail()
  @Expose()
  email!: string;

  @ApiProperty({
    example: 'Customer@123456',
    description: 'Mật khẩu của người dùng',
  })
  @IsString()
  @Expose()
  password!: string;
}
