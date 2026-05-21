// import { create } from "zustand";
// import { BorrowRequestModel } from "../models";

// interface BorrowReqState {
//   borrowReqs: BorrowRequestModel[];
//   loading: boolean;
//   error: string | null;
//   setBorrowReqs: (borrowReqs: BorrowRequestModel[]) => void;
//   addBorrowReq: (borrowReq: BorrowRequestModel) => void;
//   editBorrowReq: (id: string, borrowReq: BorrowRequestModel) => void;
//   removeBorrowReq: (id: string) => void;
//   clearBorrowReqs: () => void;
// }

// const useBorrowReqStore = create<BorrowReqState>((set) => ({
//   borrowReqs: [],
//   loading: false,
//   error: null,

//   setBorrowReqs: (borrowReqs: BorrowRequestModel[]) => set({ borrowReqs }),
//   addBorrowReq: (borrowReq: BorrowRequestModel) =>
//     set((state: any) => ({ borrowReqs: [...state.borrowReqs, borrowReq] })),
//   editBorrowReq: (id: string, borrowReq: BorrowRequestModel) =>
//     set((state: any) => {
//       const index = state.borrowReqs.findIndex((item: any) => item.id === id);
//       state.borrowReqs[index] = borrowReq;
//       return { borrowReqs: [...state.borrowReqs] };
//     }),
//   removeBorrowReq: (id: string) =>
//     set((state: any) => ({
//       borrowReqs: state.borrowReqs.filter(
//         (item: BorrowRequestModel) => String(item.id) !== String(id),
//       ),
//     })),
//   clearBorrowReqs: () => set({ borrowReqs: [] }),
// }));

// export default useBorrowReqStore;

import { create } from "zustand";
import { BorrowRequestModel } from "../models";

interface BorrowReqState {
  borrowReqs: BorrowRequestModel[];
  loading: boolean;
  error: string | null;

  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  setBorrowReqs: (borrowReqs: BorrowRequestModel[]) => void;
  addBorrowReq: (borrowReq: BorrowRequestModel) => void;
  editBorrowReq: (
    id: string | number,
    borrowReq: Partial<BorrowRequestModel>,
  ) => void;
  removeBorrowReq: (id: string | number) => void;
  clearBorrowReqs: () => void;
}

const useBorrowReqStore = create<BorrowReqState>((set) => ({
  borrowReqs: [],
  loading: false,
  error: null,

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  setBorrowReqs: (borrowReqs) => set({ borrowReqs }),

  addBorrowReq: (borrowReq) =>
    set((state) => ({
      borrowReqs: [
        borrowReq,
        ...state.borrowReqs.filter(
          (item) => String(item.id) !== String(borrowReq.id),
        ),
      ],
    })),

  editBorrowReq: (id, borrowReq) =>
    set((state) => {
      const exists = state.borrowReqs.some(
        (item) => String(item.id) === String(id),
      );

      return {
        borrowReqs: exists
          ? state.borrowReqs.map((item) =>
              String(item.id) === String(id) ? { ...item, ...borrowReq } : item,
            )
          : [borrowReq as BorrowRequestModel, ...state.borrowReqs],
      };
    }),

  removeBorrowReq: (id) =>
    set((state) => ({
      borrowReqs: state.borrowReqs.filter(
        (item) => String(item.id) !== String(id),
      ),
    })),

  clearBorrowReqs: () =>
    set({
      borrowReqs: [],
      loading: false,
      error: null,
    }),
}));

export default useBorrowReqStore;
