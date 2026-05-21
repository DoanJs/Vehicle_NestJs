import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthPassportModule } from '../auth/AuthPassport.module';
import { UserEntity } from '../user/entities/user.entity';
import { VehicleEntity } from '../vehicle/entities/vehicle.entity';
import { BorrowRequestResolver } from './borrow_request.resolver';
import { BorrowRequestService } from './borrow_request.service';
import { BorrowRequestEntity } from './entities/borrow_request.entity';
import { RealtimeModule } from '../../common/realtime/realtime.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BorrowRequestEntity, VehicleEntity, UserEntity]),
    AuthPassportModule,
    RealtimeModule
  ],
  providers: [BorrowRequestService, BorrowRequestResolver],
  exports: [BorrowRequestService],
})
export class BorrowRequestModule {}
