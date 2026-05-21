import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../user/entities/user.entity';
import { VehicleEntity } from '../../vehicle/entities/vehicle.entity';

export enum BorrowRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  RETURNED = 'returned',
}

export enum BorrowRequestType {
  BORROW = 'borrow',
  RETURN = 'return',
}

@Entity({ name: 'borrow_requests' })
export class BorrowRequestEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 1000 })
  reason: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: BorrowRequestStatus.PENDING,
  })
  status: BorrowRequestStatus;

  @Column({ type: 'varchar', length: 20, default: BorrowRequestType.BORROW })
  type: BorrowRequestType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // -----more
  
  @Column()
  vehicleId: number;

  @ManyToOne(() => VehicleEntity, { nullable: false })
  @JoinColumn({ name: 'vehicleId' })
  vehicle: VehicleEntity;

  @Column()
  requestedById: number;

  @ManyToOne(() => UserEntity, { nullable: false })
  @JoinColumn({ name: 'requestedById' })
  requestedBy: UserEntity;
}
