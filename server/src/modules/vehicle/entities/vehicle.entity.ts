// import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// @Entity({ name: 'Vehicles' })
// export class VehicleEntity {
//   @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'VerhicleID_PK' })
//   id: number;

//   @Column({ type: 'nvarchar', length: 150 })
//   type: string;

//   @Column({ type: 'nvarchar', length: 150 })
//   status: string;

//   @Column({ type: 'nvarchar', length: 150, unique: true })
//   plate: string;

//   @Column({ type: 'nvarchar', length: 150 })
//   name: string;

//   @Column({ type: 'nvarchar', length: 150, default: '' })
//   imageUrl: string;

//   @Column({ type: 'nvarchar', length: 150 })
//   fuelLevel: string;

//   @Column({ type: 'int' })
//   currentKm: number;

//   @Column({ type: 'nvarchar', length: 150 })
//   cleanStatus: string;

//   @Column({ type: 'nvarchar', length: 150 })
//   borrowedReason: string;

//   @Column({ type: 'nvarchar', length: 150 })
//   borrowedByName: string;

//   @Column({ type: "int" })
//   borrowedById: number;
// }


import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BorrowRequestEntity } from '../../borrow_request/entities/borrow_request.entity';

export enum VehicleStatus {
  AVAILABLE = 'available',
  BORROWED = 'borrowed',
  MAINTENANCE = 'maintenance',
}

@Entity({ name: 'vehicles' })
export class VehicleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 150 })
  type: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: VehicleStatus.AVAILABLE,
  })
  status: VehicleStatus;

  @Column({ type: 'nvarchar', length: 150, unique: true })
  plate: string;

  @Column({ type: 'nvarchar', length: 150 })
  name: string;

  @Column({ type: 'nvarchar', length: 500, default: '' })
  imageUrl: string;

  @Column({ type: 'nvarchar', length: 150, nullable: true })
  fuelLevel?: string;

  @Column({ type: 'int', default: 0 })
  currentKm: number;

  @Column({ type: 'nvarchar', length: 150, nullable: true })
  cleanStatus?: string;

  // Request đang giữ xe hiện tại
  @Column({ type: 'int', nullable: true })
  borrowRequestId?: number | null;

  @OneToOne(() => BorrowRequestEntity, { nullable: true })
  @JoinColumn({ name: 'borrowRequestId' })
  borrowRequest?: BorrowRequestEntity | null;
}