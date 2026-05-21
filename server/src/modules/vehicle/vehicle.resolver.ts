import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateVehicleInput } from './inputs/create-vehicle.input';
import { UpdateVehicleInput } from './inputs/update-vehicle.input';
import { VehicleMapper } from './mappers/vehicle.mapper';
import { VehicleModel } from './models/vehicle.model';
import { VehicleService } from './vehicle.service';
import { UseGuards } from '@nestjs/common';
import { GraphQLGuard } from '../auth/authentication/GraphQL.Guard';

@Resolver(() => VehicleModel)
@UseGuards(GraphQLGuard)
export class VehicleResolver {
  constructor(private readonly vehicleService: VehicleService) {}

  @Query(() => [VehicleModel], { name: 'vehicles' })
  async vehicles(): Promise<VehicleModel[]> {
    const entities = await this.vehicleService.findAll();
    return VehicleMapper.toModels(entities);
  }

  @Query(() => VehicleModel, { name: 'vehicle' })
  async vehicle(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<VehicleModel> {
    const entity = await this.vehicleService.findOne(id);
    return VehicleMapper.toModel(entity);
  }

  @Mutation(() => VehicleModel)
  async createVehicle(
    @Args('input') input: CreateVehicleInput,
  ): Promise<VehicleModel> {
    const entity = await this.vehicleService.create(input);
    return VehicleMapper.toModel(entity);
  }

  @Mutation(() => VehicleModel)
  async updateVehicle(
    @Args('input') input: UpdateVehicleInput,
  ): Promise<VehicleModel> {
    const entity = await this.vehicleService.update(input);
    return VehicleMapper.toModel(entity);
  }

  @Mutation(() => Boolean, { name: 'deleteVehicle' })
  async deleteVehicle(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.vehicleService.delete(id);
  }
}
