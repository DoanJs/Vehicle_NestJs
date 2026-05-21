import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleEntity } from './entities/vehicle.entity';
import { VehicleResolver } from './vehicle.resolver';
import { VehicleService } from './vehicle.service';
import { AuthPassportModule } from '../auth/AuthPassport.module';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleEntity]), AuthPassportModule],
  providers: [VehicleResolver, VehicleService],
  exports: [VehicleService],
})
export class VehicleModule {}