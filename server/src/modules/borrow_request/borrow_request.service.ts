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
import { Permission } from '../auth/authorization/permission.enum';
import { UserEntity } from '../user/entities/user.entity';
import {
  VehicleEntity,
  VehicleStatus,
} from '../vehicle/entities/vehicle.entity';
import {
  BorrowRequestEntity,
  BorrowRequestStatus,
  BorrowRequestType,
} from './entities/borrow_request.entity';
import { SubmitBorrowRequestInput } from './inputs/submit-borrow-request.input';
import { UpdateBorrowRequestInput } from './inputs/update-borrow-request.input';
import { ApproveBorrowRequestResponse } from './models/approve-borrow-request-response';
import { DeleteBorrowRequestResponse } from './models/delete-borrow-request-response.model';

@Injectable()
export class BorrowRequestService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(BorrowRequestEntity)
    private readonly borrowRequestRepository: Repository<BorrowRequestEntity>,

    @InjectRepository(VehicleEntity)
    private readonly vehicleRepository: Repository<VehicleEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    private readonly realtimeService: RealtimeService,
  ) {}

  async updateBorrowRequest(
    user: any,
    input: UpdateBorrowRequestInput,
  ): Promise<BorrowRequestEntity> {
    const entity = await this.borrowRequestRepository.findOne({
      where: { id: input.id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu mượn xe');
    }

    const canUpdateAll = user.permissions?.includes(
      Permission.BORROW_REQUEST_UPDATE_ALL,
    );

    const canUpdateOwn = user.permissions?.includes(
      Permission.BORROW_REQUEST_UPDATE_OWN,
    );

    const isOwner = entity.requestedById === user.id;

    if (!canUpdateAll && !(canUpdateOwn && isOwner)) {
      throw new ForbiddenException('Bạn không có quyền cập nhật yêu cầu này');
    }

    if (entity.status !== BorrowRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được cập nhật yêu cầu ở trạng thái chờ duyệt',
      );
    }

    if (input.vehicleId !== undefined) {
      const vehicle = await this.vehicleRepository.findOne({
        where: { id: input.vehicleId },
      });

      if (!vehicle) {
        throw new NotFoundException('Không tìm thấy xe');
      }

      entity.vehicleId = input.vehicleId;
    }

    if (input.reason !== undefined) {
      entity.reason = input.reason;
    }

    if (input.type !== undefined) {
      entity.type = input.type;
    }

    const updated = await this.borrowRequestRepository.save(entity);

    return this.borrowRequestRepository.findOneOrFail({
      where: { id: updated.id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });
  }

  async deleteBorrowRequest(
    user: any,
    id: number,
  ): Promise<DeleteBorrowRequestResponse> {
    const entity = await this.borrowRequestRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu mượn xe');
    }

    const canDeleteAll = user.permissions?.includes(
      Permission.BORROW_REQUEST_DELETE_ALL,
    );

    const canDeleteOwn = user.permissions?.includes(
      Permission.BORROW_REQUEST_DELETE_OWN,
    );

    const isOwner = entity.requestedById === user.id;

    if (!canDeleteAll && !(canDeleteOwn && isOwner)) {
      throw new ForbiddenException('Bạn không có quyền xoá yêu cầu này');
    }

    if (entity.status !== BorrowRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được xoá yêu cầu ở trạng thái chờ duyệt',
      );
    }

    await this.borrowRequestRepository.remove(entity);

    return {
      success: true,
      message: 'Xoá yêu cầu mượn xe thành công',
    };
  }

  // -------new

  async getAllBorrows(user: any): Promise<BorrowRequestEntity[]> {
    return this.borrowRequestRepository.find({
      relations: {
        vehicle: true,
        requestedBy: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async getBorrowRequest(user: any, id: number): Promise<BorrowRequestEntity> {
    const entity = await this.borrowRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu mượn xe');
    }

    return entity;
  }

  async submitBorrowRequest(
    currentUser: {
      sub?: number;
      id?: number;
      email?: string;
      fullName?: string;
    },
    input: SubmitBorrowRequestInput,
  ) {
    const userId = currentUser?.sub ?? currentUser?.id;

    if (!userId) {
      throw new BadRequestException(
        'Không xác định được người dùng đăng nhập.',
      );
    }

    const { vehicleId, reason } = input;

    if (!vehicleId) {
      throw new BadRequestException('Thiếu vehicleId.');
    }

    if (!reason?.trim()) {
      throw new BadRequestException('Vui lòng nhập mục đích mượn xe.');
    }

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

    if (vehicle.status !== 'available') {
      throw new ConflictException(
        'Xe hiện không sẵn sàng để gửi yêu cầu mượn.',
      );
    }

    const pendingRequest = await this.borrowRequestRepository.findOne({
      where: {
        vehicleId,
        status: BorrowRequestStatus.PENDING,
      },
    });

    if (pendingRequest) {
      throw new ConflictException('Xe này đã có yêu cầu mượn đang chờ duyệt.');
    }

    const entity = this.borrowRequestRepository.create({
      vehicleId: vehicle.id,
      requestedById: user.id,
      reason: reason.trim(),
      status: BorrowRequestStatus.PENDING,
      type: BorrowRequestType.BORROW,
    });

    const saved = await this.borrowRequestRepository.save(entity);

    // phần realtime
    this.realtimeService.emitSnapshot('borrow_request', {
      collection: 'borrow_request',
      type: 'added',
      doc: {
        id: saved.id,
        vehicleId: saved.vehicleId,
        requestedById: saved.requestedById,
        reason: saved.reason,
        status: saved.status.toUpperCase(),
        type: saved.type.toUpperCase(),

        requestedBy: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
        },

        vehicle: {
          id: vehicle.id,
          status: vehicle.status,
          name: vehicle.name,
          plate: vehicle.plate,
        },
      },
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Đã gửi yêu cầu mượn xe. Vui lòng chờ admin xác nhận.',
      requestId: saved.id,
    };
  }

  async approveBorrowRequest(
    user: any,
    id: number,
  ): Promise<ApproveBorrowRequestResponse> {
    const entity = await this.borrowRequestRepository.findOne({
      where: { id },
      relations: {
        vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu mượn xe');
    }

    const canApprove = user.permissions?.includes(
      Permission.BORROW_REQUEST_APPROVE,
    );

    const isOwner = entity.requestedById === user.id;

    if (!canApprove && !isOwner) {
      throw new ForbiddenException('Bạn không có quyền duyệt yêu cầu này');
    }

    if (entity.type !== BorrowRequestType.BORROW) {
      throw new BadRequestException('Không phải yêu cầu mượn xe');
    }

    if (entity.status !== BorrowRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được duyệt yêu cầu ở trạng thái chờ duyệt',
      );
    }

    if (!entity.vehicle) {
      throw new NotFoundException('Không tìm thấy xe');
    }

    if (entity.vehicle.status !== 'available') {
      throw new ConflictException('Xe không sẵn sàng');
    }

    await this.dataSource.transaction(async (manager) => {
      entity.vehicle.status = VehicleStatus.BORROWED;
      entity.vehicle.borrowRequestId = entity.id;

      entity.status = BorrowRequestStatus.APPROVED;

      await manager.save(entity.vehicle);
      await manager.save(entity);
    });

    const payload = {
      collection: 'borrow_request',
      type: 'modified',
      doc: {
        ...entity,
        status: BorrowRequestStatus.APPROVED,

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
          status: VehicleStatus.BORROWED,
          borrowRequestId: entity.id,

          borrowRequest: {
            ...entity,
            id: entity.id,
            status: BorrowRequestStatus.APPROVED,

            requestedBy: entity.requestedBy
              ? {
                  id: entity.requestedBy.id,
                  email: entity.requestedBy.email,
                  fullName: entity.requestedBy.fullName,
                }
              : null,
          },
        },
      },
      createdAt: new Date().toISOString(),
    };

    this.realtimeService.emitSnapshot(
      ['borrow_request', `vehicle:${entity.vehicleId}`],
      payload,
    );

    return {
      success: true,
      message: 'Duyệt yêu cầu mượn xe thành công',
    };
  }

  async rejectBorrowRequest(
    user: any,
    id: number,
  ): Promise<ApproveBorrowRequestResponse> {
    const entity = await this.borrowRequestRepository.findOne({
      where: { id },
      relations: {
        // vehicle: true,
        requestedBy: true,
      },
    });

    if (!entity) {
      throw new NotFoundException('Không tìm thấy yêu cầu mượn xe');
    }

    const canReject = user.permissions?.includes(
      Permission.BORROW_REQUEST_REJECT,
    );

    if (!canReject) {
      throw new ForbiddenException('Bạn không có quyền từ chối yêu cầu này');
    }

    if (entity.type !== BorrowRequestType.BORROW) {
      throw new BadRequestException('Không phải yêu cầu mượn xe');
    }

    if (entity.status !== BorrowRequestStatus.PENDING) {
      throw new ForbiddenException(
        'Chỉ được từ chối yêu cầu ở trạng thái chờ duyệt',
      );
    }

    entity.status = BorrowRequestStatus.REJECTED;

    await this.borrowRequestRepository.save(entity);

    this.realtimeService.emitSnapshot('borrow_request', {
      collection: 'borrow_request',
      type: 'modified',
      doc: {
        ...entity,
        id: entity.id,
        status: BorrowRequestStatus.REJECTED,

        requestedBy: entity.requestedBy
          ? {
              id: entity.requestedBy.id,
              email: entity.requestedBy.email,
              fullName: entity.requestedBy.fullName,
            }
          : null,

        // vehicle: entity.vehicle
        //   ? {
        //       id: entity.vehicle.id,
        //       status: entity.vehicle.status,
        //       borrowRequestId: entity.vehicle.borrowRequestId,
        //     }
        //   : null,
      },
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Từ chối yêu cầu mượn xe thành công',
    };
  }
}
