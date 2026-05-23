import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEmail, IsString } from 'class-validator';
import { BaseDto } from 'src/core/base/base.dto';
import { UserRole } from '../const/user.const';

export class UserDto extends BaseDto {
  @ApiProperty()
  @IsString()
  @Expose()
  name: string;

  @ApiProperty()
  @IsEmail()
  @Expose()
  email: string;

  @ApiProperty({
    enum: UserRole,
  })
  @Expose()
  role: UserRole;
}
