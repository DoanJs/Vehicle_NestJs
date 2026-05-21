import { RefuelRequestEntity } from '../entities/refuel_request.entity';
import { RefuelRequestModel } from '../models/refuel_request.model';

export class RefuelRequestMapper {
  static toModel(entity: RefuelRequestEntity): RefuelRequestModel {
    return {
      id: entity.id,
      liters: entity.liters,
      fuelLevel: entity.fuelLevel,
      previousFuelLevel: entity.previousFuelLevel,
      note: entity.note ?? '',

      status: entity.status,
      type: entity.type as any,

      createdAt: entity.createdAt ?? null,
      updatedAt: entity.updatedAt ?? null,

      requestedById: entity.requestedById,
      vehicleId: entity.vehicleId,

      vehicle: entity.vehicle,
      requestedBy: entity.requestedBy,
    };
  }

  static toModels(entities: RefuelRequestEntity[]): RefuelRequestModel[] {
    return entities.map((entity) => this.toModel(entity));
  }
}