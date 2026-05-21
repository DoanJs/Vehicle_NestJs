// import {} from "@apollo/client";
// import { ReactNode, useEffect } from "react";
// import { apolloClient } from "./grapql/apolloClient";
// import { borrowReqsVar, vehiclesVar } from "./grapql/cache";
// import { GET_ALL_BORROWS, GET_ALL_VEHICLES } from "./grapql/query";
// import { socket } from "./services/socket";

// type AppProviderProps = {
//   children: ReactNode;
// };

// export default function AppProvider({ children }: AppProviderProps) {
//   useEffect(() => {
//     const fetchInitialData = async () => {
//       try {
//         const [borrowRes, vehicleRes]: any[] = await Promise.all([
//           apolloClient.query({
//             query: GET_ALL_BORROWS,
//             fetchPolicy: "network-only",
//           }),
//           apolloClient.query({
//             query: GET_ALL_VEHICLES,
//             fetchPolicy: "network-only",
//           }),
//         ]);

//         borrowReqsVar(borrowRes.data.getAllBorrows);
//         vehiclesVar(vehicleRes.data.vehicles);

//         console.log("Initial borrow requests:", borrowRes.data.getAllBorrows);
//         console.log("Initial vehicles:", vehicleRes.data.vehicles);
//       } catch (error) {
//         console.error("Fetch initial data error:", error);
//       }
//     };

//     const handleBorrowSnapshot = (snapshot: any) => {
//       console.log("BORROW SNAPSHOT:", snapshot);

//       if (snapshot.type === "added") {
//         borrowReqsVar([
//           snapshot.doc,
//           ...borrowReqsVar().filter(
//             (item: any) => String(item.id) !== String(snapshot.doc.id),
//           ),
//         ]);
//       }

//       if (snapshot.type === "modified") {
//         borrowReqsVar(
//           borrowReqsVar().map((item: any) =>
//             String(item.id) === String(snapshot.doc.id)
//               ? {
//                   ...item,
//                   ...snapshot.doc,
//                 }
//               : item,
//           ),
//         );

//         if (snapshot.doc.vehicle) {
//           vehiclesVar(
//             vehiclesVar().map((vehicle: any) =>
//               String(vehicle.id) === String(snapshot.doc.vehicle.id)
//                 ? {
//                     ...vehicle,
//                     status: snapshot.doc.vehicle.status,
//                     borrowRequestId: snapshot.doc.vehicle.borrowRequestId,
//                     borrowRequest: snapshot.doc.vehicle.borrowRequest,
//                   }
//                 : vehicle,
//             ),
//           );
//         }
//       }

//       if (snapshot.type === "removed") {
//         borrowReqsVar(
//           borrowReqsVar().filter(
//             (item: any) => String(item.id) !== String(snapshot.doc.id),
//           ),
//         );
//       }
//     };

//     fetchInitialData();

//     // Khi mở app, user xin vào nhóm borrow_request
//     socket.emit("subscribe", {
//       room: "borrow_request",
//     });

//     // Lắng nghe sự kiện snapshot
//     socket.on("snapshot", handleBorrowSnapshot);
//     // socket.on("subscribed", (data) => {
//     //   console.log(data);
//     // });

//     // Khi rời app thì rời luôn room, ngừng việc lắng nghe sự kiện snapshot
//     return () => {
//       socket.emit("unsubscribe", {
//         room: "borrow_request",
//       });

//       socket.off("snapshot", handleBorrowSnapshot);
//     };
//   }, []);

//   return <>{children}</>;
// }

import { ReactNode, useEffect } from "react";
import { apolloClient } from "./grapql/apolloClient";
import {
  GET_ALL_BORROWS,
  GET_ALL_REFUELS,
  GET_ALL_RETURNS,
  GET_ALL_VEHICLES,
} from "./grapql/query";
import { socket } from "./services/socket";
import {
  useBorrowReqStore,
  useRefuelReqStore,
  useReturnReqStore,
  useUserStore,
  useVehicleStore,
} from "./zustand";

type AppProviderProps = {
  children: ReactNode;
};

export default function AppProvider({ children }: AppProviderProps) {
  const { user } = useUserStore();
  const { removeBorrowReq, editBorrowReq, addBorrowReq, setBorrowReqs } =
    useBorrowReqStore();
  const { editVehicle, setVehicles } = useVehicleStore();
  const { setReturnReqs, addReturnReq, editReturnReq, removeReturnReq } = useReturnReqStore();
  const {setRefuelReqs, addRefuelReq, editRefuelReq, removeRefuelReq} = useRefuelReqStore()

  // useEffect(() => {
  //   if (!user || user.role !== "ADMIN") {
  //     return;
  //   }

  //   const fetchInitialData = async () => {
  //     try {
  //       const [borrowRes, vehicleRes, returnReqs]: any[] = await Promise.all([
  //         apolloClient.query({
  //           query: GET_ALL_BORROWS,
  //           fetchPolicy: "network-only",
  //         }),
  //         apolloClient.query({
  //           query: GET_ALL_VEHICLES,
  //           fetchPolicy: "network-only",
  //         }),
  //         apolloClient.query({
  //           query: GET_ALL_RETURNS,
  //           fetchPolicy: "network-only",
  //         }),
  //       ]);

  //       setBorrowReqs(borrowRes.data.getAllBorrows);
  //       setVehicles(vehicleRes.data.vehicles);
  //       setReturnReqs(returnReqs.data.getAllReturns)
  //     } catch (error) {
  //       console.error("Fetch initial data error:", error);
  //     }
  //   };

  //   const handleBorrowSnapshot = (snapshot: any) => {
  //     console.log('snapshot: ', snapshot)
  //     if (snapshot.type === "added") {
  //       addBorrowReq(snapshot.doc);
  //       return;
  //     }

  //     if (snapshot.type === "modified") {
  //       editBorrowReq(String(snapshot.doc.id), snapshot.doc);

  //       if (snapshot.doc.vehicle) {
  //         editVehicle(String(snapshot.doc.vehicle.id), snapshot.doc.vehicle);
  //       }

  //       return;
  //     }

  //     if (snapshot.type === "removed") {
  //       removeBorrowReq(String(snapshot.doc.id));

  //       return;
  //     }
  //   };

  //   fetchInitialData();

  //   socket.emit("subscribe", {
  //     room: "borrow_request",
  //   });

  //   socket.on("snapshot", handleBorrowSnapshot);

  //   return () => {
  //     socket.emit("unsubscribe", {
  //       room: "borrow_request",
  //     });

  //     socket.off("snapshot", handleBorrowSnapshot);
  //   };
  // }, [user]);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      return;
    }

    const rooms = ["borrow_request", "return_request", "refuel_request"];

    const fetchInitialData = async () => {
      try {
        const [borrowRes, vehicleRes, returnRes, refuelRes]: any[] =
          await Promise.all([
            apolloClient.query({
              query: GET_ALL_BORROWS,
              fetchPolicy: "network-only",
            }),
            apolloClient.query({
              query: GET_ALL_VEHICLES,
              fetchPolicy: "network-only",
            }),
            apolloClient.query({
              query: GET_ALL_RETURNS,
              fetchPolicy: "network-only",
            }),
            apolloClient.query({
              query: GET_ALL_REFUELS,
              fetchPolicy: "network-only",
            }),
          ]);

        setBorrowReqs(borrowRes.data.getAllBorrows || []);
        setVehicles(vehicleRes.data.vehicles || []);
        setReturnReqs(returnRes.data.getAllReturns || []);
        setRefuelReqs(refuelRes.data.getAllRefuels || []);

      } catch (error) {
        console.error("Fetch initial data error:", error);
      }
    };

    const handleRequestSnapshot = (snapshot: any) => {
      console.log("snapshot-->>: ", snapshot);

      const { collection, type, doc } = snapshot;

      if (!collection || !doc?.id) return;

      if (doc.vehicle) {
        editVehicle(String(doc.vehicle.id), doc.vehicle);
      }

      if (collection === "borrow_request") {
        if (type === "added") {
          addBorrowReq(doc);
          return;
        }

        if (type === "modified") {
          editBorrowReq(String(doc.id), doc);
          return;
        }

        if (type === "removed") {
          removeBorrowReq(String(doc.id));
          return;
        }
      }

      if (collection === "return_request") {
        if (type === "added") {
          addReturnReq(doc);
          return;
        }

        if (type === "modified") {
          editReturnReq(String(doc.id), doc);
          return;
        }

        if (type === "removed") {
          removeReturnReq(String(doc.id));
          return;
        }
      }

      if (collection === "refuel_request") {
        if (type === "added") {
          addRefuelReq(doc);
          return;
        }

        if (type === "modified") {
          editRefuelReq(String(doc.id), doc);
          return;
        }

        if (type === "removed") {
          removeRefuelReq(String(doc.id));
        }
      }
    };

    fetchInitialData();

    rooms.forEach((room) => {
      socket.emit("subscribe", { room });
    });

    socket.on("snapshot", handleRequestSnapshot);

    return () => {
      rooms.forEach((room) => {
        socket.emit("unsubscribe", { room });
      });

      socket.off("snapshot", handleRequestSnapshot);
    };
  }, [user]);

  return <>{children}</>;
}
