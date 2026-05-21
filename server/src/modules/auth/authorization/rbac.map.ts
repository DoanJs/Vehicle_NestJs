import { Permission } from "./permission.enum";
import { Role } from "./role.enum";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.ADMIN]: [
    // borrow request
    Permission.BORROW_REQUEST_CREATE,
    Permission.BORROW_REQUEST_READ_OWN,
    Permission.BORROW_REQUEST_READ_ALL,
    Permission.BORROW_REQUEST_APPROVE,
    Permission.BORROW_REQUEST_REJECT,
    Permission.BORROW_REQUEST_UPDATE_ALL,
    Permission.BORROW_REQUEST_UPDATE_OWN,
    Permission.BORROW_REQUEST_DELETE_ALL,
    Permission.BORROW_REQUEST_DELETE_OWN,

    // return request
    Permission.RETURN_REQUEST_CREATE,
    Permission.RETURN_REQUEST_READ_OWN,
    Permission.RETURN_REQUEST_READ_ALL,
    Permission.RETURN_REQUEST_APPROVE,
    Permission.RETURN_REQUEST_REJECT,
    Permission.RETURN_REQUEST_UPDATE_ALL,
    Permission.RETURN_REQUEST_UPDATE_OWN,
    Permission.RETURN_REQUEST_DELETE_ALL,
    Permission.RETURN_REQUEST_DELETE_OWN,

    // refuel request
    Permission.REFUEL_REQUEST_CREATE,
    Permission.REFUEL_REQUEST_READ_OWN,
    Permission.REFUEL_REQUEST_READ_ALL,
    Permission.REFUEL_REQUEST_APPROVE,
    Permission.REFUEL_REQUEST_REJECT,
    Permission.REFUEL_REQUEST_UPDATE_ALL,
    Permission.REFUEL_REQUEST_UPDATE_OWN,
    Permission.REFUEL_REQUEST_DELETE_ALL,
    Permission.REFUEL_REQUEST_DELETE_OWN,

    // vehicle
    Permission.VEHICLE_READ,
    Permission.VEHICLE_CREATE,
    Permission.VEHICLE_UPDATE,
    Permission.VEHICLE_DELETE,
  ],

  [Role.STAFF]: [
    // borrow
    Permission.BORROW_REQUEST_READ_ALL,
    Permission.BORROW_REQUEST_APPROVE,
    Permission.BORROW_REQUEST_REJECT,

    // return
    Permission.RETURN_REQUEST_READ_ALL,
    Permission.RETURN_REQUEST_APPROVE,
    Permission.RETURN_REQUEST_REJECT,

    // refuel
    Permission.REFUEL_REQUEST_READ_ALL,
    Permission.REFUEL_REQUEST_APPROVE,
    Permission.REFUEL_REQUEST_REJECT,

    // vehicle
    Permission.VEHICLE_READ,
    Permission.VEHICLE_UPDATE,
  ],

  [Role.USER]: [
    // borrow
    Permission.BORROW_REQUEST_CREATE,
    Permission.BORROW_REQUEST_READ_OWN,
    Permission.BORROW_REQUEST_UPDATE_OWN,
    Permission.BORROW_REQUEST_DELETE_OWN,

    // return
    Permission.RETURN_REQUEST_CREATE,
    Permission.RETURN_REQUEST_READ_OWN,
    Permission.RETURN_REQUEST_UPDATE_OWN,
    Permission.RETURN_REQUEST_DELETE_OWN,

    // refuel
    Permission.REFUEL_REQUEST_CREATE,
    Permission.REFUEL_REQUEST_READ_OWN,
    Permission.REFUEL_REQUEST_UPDATE_OWN,
    Permission.REFUEL_REQUEST_DELETE_OWN,

    // vehicle
    Permission.VEHICLE_READ,
  ],
};