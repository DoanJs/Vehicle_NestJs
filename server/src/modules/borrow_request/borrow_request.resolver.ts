import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLGuard } from '../auth/authentication/graphql.guard';
import { CurrentUser } from '../auth/authentication/User.decorator.graphql';
import { Permission } from '../auth/authorization/permission.enum';
import { Permissions } from '../auth/authorization/permissions.decorator';
import { PermissionsGuard } from '../auth/authorization/permissions.guard';
import { BorrowRequestService } from './borrow_request.service';
import { SubmitBorrowRequestInput } from './inputs/submit-borrow-request.input';
import { UpdateBorrowRequestInput } from './inputs/update-borrow-request.input';
import { BorrowRequestMapper } from './mappers/borrow_request.mapper';
import { BorrowRequestModel } from './models/borrow_request.model';
import { DeleteBorrowRequestResponse } from './models/delete-borrow-request-response.model';
import { SubmitBorrowRequestResponse } from './models/submit-borrow-request-response.model';
import { ApproveBorrowRequestResponse } from './models/approve-borrow-request-response';

@Resolver()
@UseGuards(GraphQLGuard)
export class BorrowRequestResolver {
  constructor(private readonly borrowRequestService: BorrowRequestService) {}

  @Mutation(() => SubmitBorrowRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_CREATE)
  async submitBorrowRequest(
    @CurrentUser() user: any,
    @Args('input') input: SubmitBorrowRequestInput,
  ): Promise<SubmitBorrowRequestResponse> {
    return this.borrowRequestService.submitBorrowRequest(user, input);
  }

  @Query(() => [BorrowRequestModel], { name: 'getAllBorrows' })
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_READ_ALL)
  async getAllBorrows(@CurrentUser() user: any): Promise<BorrowRequestModel[]> {
    const entity = await this.borrowRequestService.getAllBorrows(user);
    return BorrowRequestMapper.toModels(entity);
  }

  @Query(() => BorrowRequestModel, { name: 'getBorrowRequest' })
  @UseGuards(PermissionsGuard)
  @Permissions(
    // Permission.BORROW_REQUEST_READ_ALL,
    Permission.BORROW_REQUEST_READ_OWN,
  )
  async getBorrowRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<BorrowRequestModel> {
    const entity = await this.borrowRequestService.getBorrowRequest(user, id);
    return BorrowRequestMapper.toModel(entity);
  }

  @Mutation(() => BorrowRequestModel)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_UPDATE_OWN)
  async updateBorrowRequest(
    @CurrentUser() user: any,
    @Args('input') input: UpdateBorrowRequestInput,
  ): Promise<BorrowRequestModel> {
    const entity = await this.borrowRequestService.updateBorrowRequest(
      user,
      input,
    );
    return BorrowRequestMapper.toModel(entity);
  }

  @Mutation(() => DeleteBorrowRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_DELETE_OWN)
  async deleteBorrowRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<DeleteBorrowRequestResponse> {
    return this.borrowRequestService.deleteBorrowRequest(user, id);
  }

  @Mutation(() => ApproveBorrowRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_APPROVE)
  async approveBorrowRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveBorrowRequestResponse> {
    return this.borrowRequestService.approveBorrowRequest(user, id);
  }

  @Mutation(() => ApproveBorrowRequestResponse)
  @UseGuards(PermissionsGuard)
  @Permissions(Permission.BORROW_REQUEST_REJECT)
  async rejectBorrowRequest(
    @CurrentUser() user: any,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<ApproveBorrowRequestResponse> {
    return this.borrowRequestService.rejectBorrowRequest(user, id);
  }
}
