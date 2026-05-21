import { VehicleModel } from "./VehicleModel";

export interface BorrowRequestModel {
  id: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED";
  type: "BORROW" | "RETURN";

  requestedById: number;
  vehicleId: number;

  requestedBy?: {
    id: number;
    fullName: string;
    email: string;
  } | null;

  vehicle?: VehicleModel
}
