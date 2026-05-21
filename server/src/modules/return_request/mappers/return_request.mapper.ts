import { ReturnRequestEntity } from '../entities/return_request.entity';
import { ReturnRequestModel } from '../models/return_request.model';

export class ReturnRequestMapper {
  static toModel(entity: ReturnRequestEntity): ReturnRequestModel {
    return {
      id: entity.id,
      currentKm: entity.currentKm,
      fuelLevel: entity.fuelLevel,
      cleanStatus: entity.cleanStatus,
      note: entity.note ?? '',

      status: entity.status,
      type: entity.type as any,
      kmIncrease: entity.kmIncrease,

      createdAt: entity.createdAt ?? null,
      updatedAt: entity.updatedAt ?? null,

      requestedById: entity.requestedById,
      vehicleId: entity.vehicleId,

      vehicle: entity.vehicle,
      requestedBy: entity.requestedBy,
    };
  }

  static toModels(entities: ReturnRequestEntity[]): ReturnRequestModel[] {
    return entities.map((entity) => this.toModel(entity));
  }
}
