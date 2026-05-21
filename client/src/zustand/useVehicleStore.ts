// import { create } from 'zustand';
// import { VehicleModel } from '../models/VehicleModel';

// interface VehicleState {
//     vehicles: VehicleModel[];
//     loading: boolean;
//     error: string | null;
//     setVehicles: (vehicles: VehicleModel[]) => void;
//     addVehicle: (vehicle: VehicleModel) => void;
//     editVehicle: (id: string, vehicle: VehicleModel) => void
//     removeVehicle: (id: string) => void;
//     clearVehicles: () => void;
// }

// const useVehicleStore = create<VehicleState>((set) => ({
//     vehicles: [],
//     loading: false,
//     error: null,

//     setVehicles: (vehicles: VehicleModel[]) => set({ vehicles }),
//     addVehicle: (vehicle: VehicleModel) =>
//         set((state: any) => ({ vehicles: [...state.vehicles, vehicle] })),
//     editVehicle: (id: string, vehicle: VehicleModel) =>
//         set((state: any) => {
//             const index = state.vehicles.findIndex((item: any) => item.id === id)
//             state.vehicles[index] = vehicle
//             return ({ vehicles: [...state.vehicles] })
//         }),
//     removeVehicle: (id: string) =>
//         set((state: any) => ({
//             vehicles: state.vehicles.filter((item: VehicleModel) => String(item.id) !== String(id)),
//         })),
//     clearVehicles: () => set({ vehicles: [] }),
// }));

// export default useVehicleStore;

import { create } from "zustand";
import { VehicleModel } from "../models/VehicleModel";

interface VehicleState {
  vehicles: VehicleModel[];
  loading: boolean;
  error: string | null;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  setVehicles: (vehicles: VehicleModel[]) => void;
  addVehicle: (vehicle: VehicleModel) => void;
  editVehicle: (id: string | number, vehicle: Partial<VehicleModel>) => void;
  removeVehicle: (id: string | number) => void;
  clearVehicles: () => void;
}

const useVehicleStore = create<VehicleState>((set) => ({
  vehicles: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  setVehicles: (vehicles) => set({ vehicles }),

  addVehicle: (vehicle) =>
    set((state) => ({
      vehicles: [
        vehicle,
        ...state.vehicles.filter(
          (item) => String(item.id) !== String(vehicle.id),
        ),
      ],
    })),

  editVehicle: (id, vehicle) =>
    set((state) => {
      const exists = state.vehicles.some(
        (item) => String(item.id) === String(id),
      );

      return {
        vehicles: exists
          ? state.vehicles.map((item) =>
              String(item.id) === String(id) ? { ...item, ...vehicle } : item,
            )
          : [vehicle as VehicleModel, ...state.vehicles],
      };
    }),

  removeVehicle: (id) =>
    set((state) => ({
      vehicles: state.vehicles.filter((item) => String(item.id) !== String(id)),
    })),

  clearVehicles: () =>
    set({
      vehicles: [],
      loading: false,
      error: null,
    }),
}));

export default useVehicleStore;
