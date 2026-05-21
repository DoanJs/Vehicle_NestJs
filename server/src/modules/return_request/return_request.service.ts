import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { RealtimeService } from '../../common/realtime/realtime.service';
import { UserEntity } from '../user/entities/user.entity';
import {
  VehicleEntity,
  VehicleStatus,
} from '../vehicle/entities/vehicle.entity';
import {
  ReturnRequestStatus,
  ReturnRequestType,
  ReturnRequestEntity,
} from './entities/return_request.entity';
import { SubmitReturnRequestInput } from './inputs/submit-return-request.input';
import { ApproveReturnRequestResponse } from './models/approve-return-request-response';

@Injectable()
export class ReturnRequestService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(ReturnRequestEntity)
    private readonly returnRequestRepository: Repository<ReturnRequestEntity>,

    @InjectRepository(VehicleEntity)
    private readonly vehicleRepository: Repository<VehicleEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    private readonly realtimeService: RealtimeService,
  ) {}

  async getAllReturns(user: any): Promise<ReturnRequestEntity[]> {
    return this.returnRequestRepository.find({
      relations: {
        vehicle: true,
        requestedBy: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async getReturnRequest(user: any, id: number): Promise<ReturnRequestEntity> {
    const entity = await this.returnRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu trả xe');
    }

    return entity;
  }

  async submitReturnRequest(currentUser: any, input: SubmitReturnRequestInput) {
    const userId = currentUser?.sub ?? currentUser?.id;

    if (!userId) {
      throw new BadRequestException(
        'Không xác định được người dùng đăng nhập.',
      );
    }

    const { vehicleId, currentKm, fuelLevel, cleanStatus, note } = input;

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }

    const vehicle = await this.vehicleRepository.findOne({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException('Không tìm thấy xe.');
    }

    if (vehicle.status !== VehicleStatus.BORROWED) {
      throw new ConflictException('Xe chưa ở trạng thái đang được mượn.');
    }

    const pendingRequest = await this.returnRequestRepository.findOne({
      where: {
        vehicleId,
        status: ReturnRequestStatus.PENDING,
        type: ReturnRequestType.RETURN,
      },
    });

    if (pendingRequest) {
      throw new ConflictException('Xe này đã có yêu cầu trả đang chờ duyệt.');
    }

    const kmIncrease = currentKm - vehicle.currentKm;

    if (kmIncrease < 0) {
      throw new BadRequestException(
        'Số km hiện tại không được nhỏ hơn số km của xe.',
      );
    }

    const entity = this.returnRequestRepository.create({
      vehicleId: vehicle.id,
      requestedById: user.id,
      currentKm,
      kmIncrease,
      fuelLevel,
      cleanStatus,
      note: note?.trim() || '',
      status: ReturnRequestStatus.PENDING,
      type: ReturnRequestType.RETURN,
    });

    const saved = await this.returnRequestRepository.save(entity);

    this.realtimeService.emitSnapshot('return_request', {
      collection: 'return_request',
      type: 'added',
      doc: {
        ...saved,
        id: saved.id,
        status: saved.status.toUpperCase(),
        type: saved.type.toUpperCase(),

        requestedBy: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
        },

        vehicle: {
          ...vehicle,
          id: vehicle.id,
        },
      },
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Đã gửi yêu cầu trả xe. Vui lòng chờ admin xác nhận.',
      requestId: saved.id,
    };
  }

  async approveReturnRequest(
    user: any,
    id: number,
  ): Promise<ApproveReturnRequestResponse> {
    const entity = await this.returnRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu trả xe');
    }

    if (entity.type !== ReturnRequestType.RETURN) {
      throw new BadRequestException('Không phải yêu cầu trả xe');
    }

    if (entity.status !== ReturnRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được duyệt yêu cầu ở trạng thái chờ duyệt',
      );
    }

    if (!entity.vehicle) {
      throw new NotFoundException('Không tìm thấy xe');
    }

    await this.dataSource.transaction(async (manager) => {
      entity.vehicle.status = VehicleStatus.AVAILABLE;
      entity.vehicle.borrowRequestId = null;
      entity.vehicle.borrowRequest = null;
      entity.vehicle.currentKm = entity.currentKm;
      entity.vehicle.fuelLevel = entity.fuelLevel;
      entity.vehicle.cleanStatus = entity.cleanStatus;

      entity.status = ReturnRequestStatus.APPROVED;

      await manager.save(entity.vehicle);
      await manager.save(entity);
    });

    const payload = {
      collection: 'return_request',
      type: 'modified',
      doc: {
        ...entity,
        id: entity.id,
        status: ReturnRequestStatus.APPROVED,

        requestedBy: entity.requestedBy
          ? {
              id: entity.requestedBy.id,
              email: entity.requestedBy.email,
              fullName: entity.requestedBy.fullName,
            }
          : null,

        vehicle: {
          ...entity.vehicle,
          id: entity.vehicle.id,
          status: VehicleStatus.AVAILABLE,
          borrowRequestId: null,
          borrowRequest: null,
          currentKm: entity.currentKm,
          fuelLevel: entity.fuelLevel,
          cleanStatus: entity.cleanStatus,
        },
      },
      createdAt: new Date().toISOString(),
    };

    this.realtimeService.emitSnapshot(
      ['return_request', `vehicle:${entity.vehicle.id}`],
      payload,
    );

    return {
      success: true,
      message: 'Duyệt yêu cầu trả xe thành công',
    };
  }

  async rejectReturnRequest(
    user: any,
    id: number,
  ): Promise<ApproveReturnRequestResponse> {
    const entity = await this.returnRequestRepository.findOne({
      where: { id },
      relations: {
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu trả xe');
    }

    if (entity.type !== ReturnRequestType.RETURN) {
      throw new BadRequestException('Không phải yêu cầu trả xe');
    }

    if (entity.status !== ReturnRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được từ chối yêu cầu ở trạng thái chờ duyệt',
      );
    }

    entity.status = ReturnRequestStatus.REJECTED;

    await this.returnRequestRepository.save(entity);

    this.realtimeService.emitSnapshot('return_request', {
      collection: 'return_request',
      type: 'modified',
      doc: {
        id: entity.id,
        vehicleId: entity.vehicleId,
        requestedById: entity.requestedById,
        currentKm: entity.currentKm,
        fuelLevel: entity.fuelLevel,
        cleanStatus: entity.cleanStatus,
        note: entity.note,

        status: ReturnRequestStatus.REJECTED,
        type: entity.type,

        requestedBy: entity.requestedBy
          ? {
              id: entity.requestedBy.id,
              email: entity.requestedBy.email,
              fullName: entity.requestedBy.fullName,
            }
          : null,
      },
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Từ chối yêu cầu trả xe thành công',
    };
  }
}
