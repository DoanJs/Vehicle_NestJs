import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLGuard } from '../auth/authentication/graphql.guard';
import { CurrentUser } from '../auth/authentication/User.decorator.graphql';
import { Permission } from '../auth/authorization/permission.enum';
import { Permissions } from '../auth/authorization/permissions.decorator';
import { PermissionsGuard } from '../auth/authorization/permissions.guard';

import { SubmitRefuelRequestInput } from './inputs/submit-refuel-request.input';
import { RefuelRequestMapper } from './mappers/refuel_request.mapper';
import { ApproveRefuelRequestResponse } from './models/approve-refuel-request-response';
import { RefuelRequestModel } from './models/refuel_request.model';
import { SubmitRefuelRequestResponse } from './models/submit-refuel-request-response.model';
import { RefuelRequestService } from './refuel_request.service';

@Resolver()
@UseGuards(GraphQLGuard)
export class RefuelRequestResolver {
  constructor(private readonly refuelRequestService: RefuelRequestService) {}

  @Mutation(() => SubmitRefuelRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.REFUEL_REQUEST_CREATE)
  async submitRefuelRequest(
    @CurrentUser() user: any,
    @Args('input') input: SubmitRefuelRequestInput,
  ): Promise<SubmitRefuelRequestResponse> {
    return this.refuelRequestService.submitRefuelRequest(user, input);
  }

  @Query(() => [RefuelRequestModel], { name: 'getAllRefuels' })
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.REFUEL_REQUEST_READ_ALL)
  async getAllRefuels(@CurrentUser() user: any): Promise<RefuelRequestModel[]> {
    const entities = await this.refuelRequestService.getAllRefuels(user);
    return RefuelRequestMapper.toModels(entities);
  }

  @Query(() => RefuelRequestModel, { name: 'getRefuelRequest' })
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.REFUEL_REQUEST_READ_OWN)
  async getRefuelRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<RefuelRequestModel> {
    const entity = await this.refuelRequestService.getRefuelRequest(user, id);
    return RefuelRequestMapper.toModel(entity);
  }

  @Mutation(() => ApproveRefuelRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.REFUEL_REQUEST_APPROVE)
  async approveRefuelRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveRefuelRequestResponse> {
    return this.refuelRequestService.approveRefuelRequest(user, id);
  }

  @Mutation(() => ApproveRefuelRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.REFUEL_REQUEST_REJECT)
  async rejectRefuelRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveRefuelRequestResponse> {
    return this.refuelRequestService.rejectRefuelRequest(user, id);
  }
}