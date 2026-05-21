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
import { VehicleEntity } from '../vehicle/entities/vehicle.entity';
import {
  RefuelRequestEntity,
  RefuelRequestStatus,
  RefuelRequestType,
} from './entities/refuel_request.entity';
import { SubmitRefuelRequestInput } from './inputs/submit-refuel-request.input';
import { ApproveRefuelRequestResponse } from './models/approve-refuel-request-response';

@Injectable()
export class RefuelRequestService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(RefuelRequestEntity)
    private readonly refuelRequestRepository: Repository<RefuelRequestEntity>,

    @InjectRepository(VehicleEntity)
    private readonly vehicleRepository: Repository<VehicleEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    private readonly realtimeService: RealtimeService,
  ) {}

  async getAllRefuels(user: any): Promise<RefuelRequestEntity[]> {
    return this.refuelRequestRepository.find({
      relations: {
        vehicle: true,
        requestedBy: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async getRefuelRequest(user: any, id: number): Promise<RefuelRequestEntity> {
    const entity = await this.refuelRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu đổ xăng');
    }

    return entity;
  }

  async submitRefuelRequest(currentUser: any, input: SubmitRefuelRequestInput) {
    const userId = currentUser?.sub ?? currentUser?.id;

    if (!userId) {
      throw new BadRequestException(
        'Không xác định được người dùng đăng nhập.',
      );
    }

    const { vehicleId, liters, fuelLevel, previousFuelLevel, note } = input;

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

    const pendingRequest = await this.refuelRequestRepository.findOne({
      where: {
        vehicleId,
        status: RefuelRequestStatus.PENDING,
        type: RefuelRequestType.REFUEL,
      },
    });

    if (pendingRequest) {
      throw new ConflictException(
        'Xe này đã có yêu cầu đổ xăng đang chờ duyệt.',
      );
    }

    const entity = this.refuelRequestRepository.create({
      vehicleId: vehicle.id,
      requestedById: user.id,
      liters,
      fuelLevel,
      previousFuelLevel,
      note: note?.trim() || '',
      status: RefuelRequestStatus.PENDING,
      type: RefuelRequestType.REFUEL,
    });

    const saved = await this.refuelRequestRepository.save(entity);

    this.realtimeService.emitSnapshot('refuel_request', {
      collection: 'refuel_request',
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
      message: 'Đã gửi yêu cầu đổ xăng. Vui lòng chờ admin xác nhận.',
      requestId: saved.id,
    };
  }

  async approveRefuelRequest(
    user: any,
    id: number,
  ): Promise<ApproveRefuelRequestResponse> {
    const entity = await this.refuelRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu đổ xăng');
    }

    if (entity.type !== RefuelRequestType.REFUEL) {
      throw new BadRequestException('Không phải yêu cầu đổ xăng');
    }

    if (entity.status !== RefuelRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được duyệt yêu cầu ở trạng thái chờ duyệt',
      );
    }

    if (!entity.vehicle) {
      throw new NotFoundException('Không tìm thấy xe');
    }

    await this.dataSource.transaction(async (manager) => {
      entity.vehicle.fuelLevel = entity.fuelLevel;
      entity.status = RefuelRequestStatus.APPROVED;

      await manager.save(entity.vehicle);
      await manager.save(entity);
    });

    this.realtimeService.emitSnapshot(
      ['refuel_request', `vehicle:${entity.vehicle.id}`],
      {
        collection: 'refuel_request',
        type: 'modified',
        doc: {
          ...entity,
          id: entity.id,
          status: RefuelRequestStatus.APPROVED,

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
            fuelLevel: entity.fuelLevel,
          },
        },
        createdAt: new Date().toISOString(),
      },
    );

    return {
      success: true,
      message: 'Duyệt yêu cầu đổ xăng thành công',
    };
  }

  async rejectRefuelRequest(
    user: any,
    id: number,
  ): Promise<ApproveRefuelRequestResponse> {
    const entity = await this.refuelRequestRepository.findOne({
      where: { id },
      relations: {
        requestedBy: true,
        vehicle: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu đổ xăng');
    }

    if (entity.type !== RefuelRequestType.REFUEL) {
      throw new BadRequestException('Không phải yêu cầu đổ xăng');
    }

    if (entity.status !== RefuelRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được từ chối yêu cầu ở trạng thái chờ duyệt',
      );
    }

    entity.status = RefuelRequestStatus.REJECTED;

    await this.refuelRequestRepository.save(entity);

    this.realtimeService.emitSnapshot('refuel_request', {
      collection: 'refuel_request',
      type: 'modified',
      doc: {
        id: entity.id,
        vehicleId: entity.vehicleId,
        requestedById: entity.requestedById,
        liters: entity.liters,
        fuelLevel: entity.fuelLevel,
        previousFuelLevel: entity.previousFuelLevel,
        note: entity.note,

        status: RefuelRequestStatus.REJECTED,
        type: entity.type,

        requestedBy: entity.requestedBy
          ? {
              id: entity.requestedBy.id,
              email: entity.requestedBy.email,
              fullName: entity.requestedBy.fullName,
            }
          : null,

        vehicle: entity.vehicle
          ? {
              ...entity.vehicle,
              id: entity.vehicle.id,
            }
          : null,
      },
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Từ chối yêu cầu đổ xăng thành công',
    };
  }
}
