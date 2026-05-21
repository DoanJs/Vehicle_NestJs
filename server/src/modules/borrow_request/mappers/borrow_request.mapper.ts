import { BorrowRequestEntity } from '../entities/borrow_request.entity';
import { BorrowRequestModel } from '../models/borrow_request.model';

export class BorrowRequestMapper {
  static toModel(entity: BorrowRequestEntity): BorrowRequestModel {
    return {
      id: entity.id,
      reason: entity.reason ?? '',
      status: entity.status,
      type: entity.type as any,
      createdAt: entity.createdAt ?? null,
      updatedAt: entity.updatedAt ?? null,
      requestedById: entity.requestedById,
      vehicleId: entity.vehicleId,

      vehicle: entity.vehicle,
      requestedBy: entity.requestedBy
    };
  }

  static toModels(entities: BorrowRequestEntity[]): BorrowRequestModel[] {
    return entities.map((entity) => this.toModel(entity));
  }
}
