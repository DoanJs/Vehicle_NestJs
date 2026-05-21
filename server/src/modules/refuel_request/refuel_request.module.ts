import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RealtimeModule } from '../../common/realtime/realtime.module';
import { AuthPassportModule } from '../auth/AuthPassport.module';
import { UserEntity } from '../user/entities/user.entity';
import { VehicleEntity } from '../vehicle/entities/vehicle.entity';
import { RefuelRequestEntity } from './entities/refuel_request.entity';
import { RefuelRequestResolver } from './refuel_request.resolver';
import { RefuelRequestService } from './refuel_request.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RefuelRequestEntity, VehicleEntity, UserEntity]),
    AuthPassportModule,
    RealtimeModule,
  ],
  providers: [RefuelRequestService, RefuelRequestResolver],
  exports: [RefuelRequestService],
})
export class RefuelRequestModule {}
