import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../../auth/authorization/role.enum';

@Entity({ name: 'Users' })
export class UserEntity {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'UserID_PK' })
  id: number;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  fullName: string;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  shortName: string;

  @Column({ type: 'nvarchar', length: 150, unique: true })
  email: string;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  password: string;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  phone: string;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  avatar: string;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  birth: string;

  @Column({
    type: 'nvarchar',
    length: 50,
    default: Role.USER,
  })
  role: Role;

  @Column({ type: 'nvarchar', length: 150, default: '' })
  position: string;
}
