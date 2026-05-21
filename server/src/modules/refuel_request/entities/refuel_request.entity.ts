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

export enum RefuelRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum RefuelRequestType {
  REFUEL = 'refuel',
}

@Entity({ name: 'refuel_requests' })
export class RefuelRequestEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  liters: number;

  @Column({ type: 'nvarchar', length: 100 })
  fuelLevel: string;

  @Column({ type: 'nvarchar', length: 100 })
  previousFuelLevel: string;

  @Column({ type: 'nvarchar', length: 1000, nullable: true })
  note?: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: RefuelRequestStatus.PENDING,
  })
  status: RefuelRequestStatus;

  @Column({
    type: 'varchar',
    length: 20,
    default: RefuelRequestType.REFUEL,
  })
  type: RefuelRequestType;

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
