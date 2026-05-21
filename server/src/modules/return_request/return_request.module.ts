import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RealtimeModule } from '../../common/realtime/realtime.module';
import { AuthPassportModule } from '../auth/AuthPassport.module';
import { UserEntity } from '../user/entities/user.entity';
import { VehicleEntity } from '../vehicle/entities/vehicle.entity';
import { ReturnRequestEntity } from './entities/return_request.entity';
import { ReturnRequestResolver } from './return_request.resolver';
import { ReturnRequestService } from './return_request.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReturnRequestEntity, VehicleEntity, UserEntity]),
    AuthPassportModule,
    RealtimeModule,
  ],
  providers: [ReturnRequestService, ReturnRequestResolver],
  exports: [ReturnRequestService],
})
export class ReturnRequestModule {}
