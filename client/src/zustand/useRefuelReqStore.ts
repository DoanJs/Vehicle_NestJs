import { create } from "zustand";
import { RefuelReqModel } from "../models";

interface RefuelReqState {
  refuelReqs: RefuelReqModel[];
  loading: boolean;
  error: string | null;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  setRefuelReqs: (refuelReqs: RefuelReqModel[]) => void;
  addRefuelReq: (refuelReq: RefuelReqModel) => void;
  editRefuelReq: (
    id: string | number,
    refuelReq: Partial<RefuelReqModel>,
  ) => void;
  removeRefuelReq: (id: string | number) => void;
  clearRefuelReqs: () => void;
}

const useRefuelReqStore = create<RefuelReqState>((set) => ({
  refuelReqs: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  setRefuelReqs: (refuelReqs) => set({ refuelReqs }),

  addRefuelReq: (refuelReq) =>
    set((state) => ({
      refuelReqs: [
        refuelReq,
        ...state.refuelReqs.filter(
          (item) => String(item.id) !== String(refuelReq.id),
        ),
      ],
    })),

  editRefuelReq: (id, refuelReq) =>
    set((state) => {
      const exists = state.refuelReqs.some(
        (item) => String(item.id) === String(id),
      );

      return {
        refuelReqs: exists
          ? state.refuelReqs.map((item) =>
              String(item.id) === String(id) ? { ...item, ...refuelReq } : item,
            )
          : [refuelReq as RefuelReqModel, ...state.refuelReqs],
      };
    }),

  removeRefuelReq: (id) =>
    set((state) => ({
      refuelReqs: state.refuelReqs.filter(
        (item) => String(item.id) !== String(id),
      ),
    })),

  clearRefuelReqs: () =>
    set({
      refuelReqs: [],
      loading: false,
      error: null,
    }),
}));

export default useRefuelReqStore;
