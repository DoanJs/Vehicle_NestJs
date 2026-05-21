import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLGuard } from '../auth/authentication/graphql.guard';
import { CurrentUser } from '../auth/authentication/User.decorator.graphql';
import { Permission } from '../auth/authorization/permission.enum';
import { Permissions } from '../auth/authorization/permissions.decorator';
import { PermissionsGuard } from '../auth/authorization/permissions.guard';

import { SubmitReturnRequestInput } from './inputs/submit-return-request.input';
import { ReturnRequestMapper } from './mappers/return_request.mapper';
import { ApproveReturnRequestResponse } from './models/approve-return-request-response';
import { ReturnRequestModel } from './models/return_request.model';
import { SubmitReturnRequestResponse } from './models/submit-return-request-response.model';
import { ReturnRequestService } from './return_request.service';

@Resolver()
@UseGuards(GraphQLGuard)
export class ReturnRequestResolver {
  constructor(private readonly returnRequestService: ReturnRequestService) {}

  @Mutation(() => SubmitReturnRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.RETURN_REQUEST_CREATE)
  async submitReturnRequest(
    @CurrentUser() user: any,
    @Args('input') input: SubmitReturnRequestInput,
  ): Promise<SubmitReturnRequestResponse> {
    return this.returnRequestService.submitReturnRequest(user, input);
  }

  @Query(() => [ReturnRequestModel], { name: 'getAllReturns' })
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.RETURN_REQUEST_READ_ALL)
  async getAllReturns(@CurrentUser() user: any): Promise<ReturnRequestModel[]> {
    const entities = await this.returnRequestService.getAllReturns(user);
    return ReturnRequestMapper.toModels(entities);
  }

  @Query(() => ReturnRequestModel, { name: 'getReturnRequest' })
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.RETURN_REQUEST_READ_OWN)
  async getReturnRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ReturnRequestModel> {
    const entity = await this.returnRequestService.getReturnRequest(user, id);
    return ReturnRequestMapper.toModel(entity);
  }

  // @Mutation(() => ReturnRequestModel)
  // @UseGuards(PermissionsGuard)
  // @Permissions(Permission.RETURN_REQUEST_UPDATE_OWN)
  // async updateReturnRequest(
  //   @CurrentUser() user: any,
  //   @Args('input') input: UpdateReturnRequestInput,
  // ): Promise<ReturnRequestModel> {
  //   const entity = await this.returnRequestService.updateReturnRequest(
  //     user,
  //     input,
  //   );

  //   return ReturnRequestMapper.toModel(entity);
  // }

  // @Mutation(() => DeleteReturnRequestResponse)
  // @UseGuards(PermissionsGuard)
  // @Permissions(Permission.RETURN_REQUEST_DELETE_OWN)
  // async deleteReturnRequest(
  //   @CurrentUser() user: any,
  //   @Args('id', { type: () => Int }) id: number,
  // ): Promise<DeleteReturnRequestResponse> {
  //   return this.returnRequestService.deleteReturnRequest(user, id);
  // }

  @Mutation(() => ApproveReturnRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.RETURN_REQUEST_APPROVE)
  async approveReturnRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveReturnRequestResponse> {
    return this.returnRequestService.approveReturnRequest(user, id);
  }

  @Mutation(() => ApproveReturnRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.RETURN_REQUEST_REJECT)
  async rejectReturnRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveReturnRequestResponse> {
    return this.returnRequestService.rejectReturnRequest(user, id);
  }
}
