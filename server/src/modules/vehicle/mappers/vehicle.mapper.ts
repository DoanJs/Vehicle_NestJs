import { BorrowRequestMapper } from '../../borrow_request/mappers/borrow_request.mapper';
import { VehicleEntity } from '../entities/vehicle.entity';
import { VehicleModel } from '../models/vehicle.model';

export class VehicleMapper {
  static toModel(entity: VehicleEntity): VehicleModel {
    return {
      id: entity.id,
      type: entity.type,
      status: entity.status,
      plate: entity.plate,
      name: entity.name,
      imageUrl: entity.imageUrl,
      fuelLevel: entity.fuelLevel,
      currentKm: entity.currentKm,
      cleanStatus: entity.cleanStatus,
      borrowRequestId: entity.borrowRequestId,

      borrowRequest: entity.borrowRequest
        ? BorrowRequestMapper.toModel(entity.borrowRequest)
        : null,
    };
  }

  static toModels(entities: VehicleEntity[]): VehicleModel[] {
    return entities.map((entity) => this.toModel(entity));
  }
}
