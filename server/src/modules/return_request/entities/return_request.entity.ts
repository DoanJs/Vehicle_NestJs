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

export enum ReturnRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum ReturnRequestType {
  RETURN = 'return',
}

@Entity({ name: 'return_requests' })
export class ReturnRequestEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 100 })
  cleanStatus: string;

  @Column({ type: 'nvarchar', length: 100 })
  fuelLevel: string;

  @Column({ type: 'nvarchar', length: 1000, nullable: true })
  note?: string;

  @Column({ type: 'int' })
  currentKm: number;

  @Column({ type: 'int', default: 0 })
  kmIncrease: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: ReturnRequestStatus.PENDING,
  })
  status: ReturnRequestStatus;

  @Column({
    type: 'varchar',
    length: 20,
    default: ReturnRequestType.RETURN,
  })
  type: ReturnRequestType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // ---------more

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
