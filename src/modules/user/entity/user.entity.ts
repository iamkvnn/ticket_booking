import { BaseEntity } from 'src/core/base/base.entity';
import { Entity, Column, Unique } from 'typeorm';
import { UserRole } from '../const/user.const';

@Entity('users')
@Unique(['email', 'role'])
export class UserEntity extends BaseEntity {
  @Column()
  email: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column()
  password: string;
}
