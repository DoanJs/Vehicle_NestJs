import { AuthPassportModule } from "./auth/AuthPassport.module";
import { BorrowRequestModule } from "./borrow_request/borrow_request.module";
import { RefuelRequestModule } from "./refuel_request/refuel_request.module";
import { ReturnRequestModule } from "./return_request/return_request.module";
import { UserModule } from "./user/user.module";
import { VehicleModule } from "./vehicle/vehicle.module";

export const modules = [
    UserModule,
    VehicleModule,
    BorrowRequestModule,
    ReturnRequestModule,
    RefuelRequestModule,
    AuthPassportModule
]