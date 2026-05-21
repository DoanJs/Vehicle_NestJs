import { create } from "zustand";
import { ReturnReqModel } from "../models";

interface ReturnReqState {
  returnReqs: ReturnReqModel[];
  loading: boolean;
  error: string | null;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  setReturnReqs: (returnReqs: ReturnReqModel[]) => void;
  addReturnReq: (returnReq: ReturnReqModel) => void;
  editReturnReq: (
    id: string | number,
    returnReq: Partial<ReturnReqModel>,
  ) => void;
  removeReturnReq: (id: string | number) => void;
  clearReturnReqs: () => void;
}

const useReturnReqStore = create<ReturnReqState>((set) => ({
  returnReqs: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  setReturnReqs: (returnReqs) => set({ returnReqs }),

  addReturnReq: (returnReq) =>
    set((state) => ({
      returnReqs: [
        returnReq,
        ...state.returnReqs.filter(
          (item) => String(item.id) !== String(returnReq.id),
        ),
      ],
    })),

  editReturnReq: (id, returnReq) =>
    set((state) => {
      const exists = state.returnReqs.some(
        (item) => String(item.id) === String(id),
      );

      return {
        returnReqs: exists
          ? state.returnReqs.map((item) =>
              String(item.id) === String(id) ? { ...item, ...returnReq } : item,
            )
          : [returnReq as ReturnReqModel, ...state.returnReqs],
      };
    }),

  removeReturnReq: (id) =>
    set((state) => ({
      returnReqs: state.returnReqs.filter(
        (item) => String(item.id) !== String(id),
      ),
    })),

  clearReturnReqs: () =>
    set({
      returnReqs: [],
      loading: false,
      error: null,
    }),
}));

export default useReturnReqStore;
