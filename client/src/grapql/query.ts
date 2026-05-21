import { gql } from "@apollo/client";

export const GET_ALL_BORROWS = gql`
  query GetAllBorrows {
    getAllBorrows {
      id
      vehicleId
      requestedById
      reason
      status
      type
      createdAt
      updatedAt

      vehicle {
        id
        plate
        name
      }
      requestedBy {
        id
        fullName
      }
    }
  }
`;
export const GET_ALL_RETURNS = gql`
  query GetAllReturns {
    getAllReturns {
      id
      cleanStatus
      fuelLevel
      note
      currentKm
      kmIncrease
      status
      type
      createdAt
      updatedAt
      vehicleId
      requestedById

      vehicle {
        id
        plate
        name
      }
      requestedBy {
        id
        fullName
      }
    }
  }
`;
export const GET_ALL_REFUELS = gql`
  query GetAllRefuels {
    getAllRefuels {
      id
      liters
      fuelLevel
      previousFuelLevel
      note
      status
      type

      createdAt
      updatedAt
      vehicleId
      requestedById

      vehicle {
        id
        plate
        name
      }
      requestedBy {
        id
        fullName
      }
    }
  }
`;
export const GET_ALL_VEHICLES = gql`
  query Vehicles {
    vehicles {
      id
      type
      name
      plate
      fuelLevel
      currentKm
      status
      borrowRequest {
        id
        reason
        requestedBy {
          id
          fullName
        }
      }
    }
  }
`;
export const APPROVE_BORROW_REQUEST = gql`
  mutation ApproveBorrowRequest($id: Int!) {
    approveBorrowRequest(id: $id) {
      success
      message
    }
  }
`;
export const REJECT_BORROW_REQUEST = gql`
  mutation RejectBorrowRequest($id: Int!) {
    rejectBorrowRequest(id: $id) {
      success
      message
    }
  }
`;
export const APPROVE_RETURN_REQUEST = gql`
  mutation ApproveReturnRequest($id: Int!) {
    approveReturnRequest(id: $id) {
      success
      message
    }
  }
`;
export const REJECT_RETURN_REQUEST = gql`
  mutation RejectReturnRequest($id: Int!) {
    rejectReturnRequest(id: $id) {
      success
      message
    }
  }
`;
export const APPROVE_REFUEL_REQUEST = gql`
  mutation ApproveRefuelRequest($id: Int!) {
    approveRefuelRequest(id: $id) {
      success
      message
    }
  }
`;
export const REJECT_REFUEL_REQUEST = gql`
  mutation RejectRefuelRequest($id: Int!) {
    rejectRefuelRequest(id: $id) {
      success
      message
    }
  }
`;
export const GET_VEHICLE_BY_ID = gql`
  query GetVehicleById($id: Int!) {
    vehicle(id: $id) {
      id
      name
      plate
      status
      currentKm
      imageUrl
      type
      fuelLevel
      cleanStatus
      borrowRequestId

      borrowRequest {
        id
        reason
        status
        type
        requestedById

        requestedBy {
          id
          fullName
          email
        }
      }
    }
  }
`;
export const SUBMIT_BORROW_REQUEST = gql`
  mutation SubmitBorrowRequest($input: SubmitBorrowRequestInput!) {
    submitBorrowRequest(input: $input) {
      success
      message
      requestId
    }
  }
`;
export const SUBMIT_RETURN_REQUEST = gql`
  mutation SubmitReturnRequest($input: SubmitReturnRequestInput!) {
    submitReturnRequest(input: $input) {
      success
      message
    }
  }
`;
export const SUBMIT_REFUEL_REQUEST = gql`
  mutation SubmitRefuelRequest($input: SubmitRefuelRequestInput!) {
    submitRefuelRequest(input: $input) {
      success
      message
    }
  }
`;