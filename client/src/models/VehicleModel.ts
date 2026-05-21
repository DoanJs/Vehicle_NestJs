import { BorrowRequestModel } from "./BorrowRequestModel";

export interface VehicleModel {
  id: number;
  name: string;
  type: string;
  plate: string;
  status: "available" | "borrowed" | "maintenance";

  imageUrl: string;
  currentKm: number;

  fuelLevel?: "empty" | "quarter" | "half" | "three_quarters" | "full";
  cleanStatus?: "clean" | "normal" | "dirty";

  borrowRequestId?: number | null;
  borrowRequest?: BorrowRequestModel | null;
}
