// import { ApolloProvider } from "@apollo/client/react";
// import { useEffect, useState } from "react";
// import { Navigate, Route, Routes } from "react-router-dom";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { SpinnerComponent } from "./components";
// import UpdateToast from "./components/UpdateToast";
// import { apolloClient } from "./grapql/apolloClient";
// import { SocketProvider } from "./providers/SocketProvider";
// import {
//   AdminScreen,
//   ForgotPasswordScreen,
//   HomeScreen,
//   LoginScreen,
//   RegisterScreen,
//   VehicleRefueScreen,
//   VehicleReturnScreen,
// } from "./screens";
// import VehicleScan from "./screens/vehicle/VehicleScan";
// import { useUserStore } from "./zustand";

// type AuthState = {
//   isLoading: boolean;
// };

// const REFRESH_TOKEN_URL = "http://localhost:5000/refresh_token";

// export async function refreshAccessToken() {
//   const response = await fetch(REFRESH_TOKEN_URL, {
//     method: "GET",
//     credentials: "include",
//   });

//   if (!response.ok) {
//     throw new Error("Refresh token failed");
//   }

//   const data = await response.json();

//   localStorage.setItem("access_token", data.access_token);

//   return data;
// }

// function decodeJwt(token: string): any | null {
//   try {
//     const payload = token.split(".")[1];
//     return JSON.parse(atob(payload));
//   } catch {
//     return null;
//   }
// }

// function isTokenExpired(token: string): boolean {
//   const decoded = decodeJwt(token);

//   if (!decoded?.exp) return true;

//   return decoded.exp * 1000 < Date.now();
// }

// export default function App() {
//   const { user, setUser } = useUserStore();

//   const [authState, setAuthState] = useState<AuthState>({
//     isLoading: true,
//   });

//   // useEffect(() => {
//   //   const token = localStorage.getItem("access_token");
//   //   console.log(token)

//   //   if (!token || isTokenExpired(token)) {
//   //     localStorage.removeItem("access_token");
//   //     setUser(null);
//   //     setAuthState({ isLoading: false });
//   //     return;
//   //   }

//   //   const decodedUser = decodeJwt(token);

//   //   if (!decodedUser) {
//   //     localStorage.removeItem("access_token");
//   //     setUser(null);
//   //     setAuthState({ isLoading: false });
//   //     return;
//   //   }

//   //   setUser({
//   //     id: decodedUser.id,
//   //     email: decodedUser.email,
//   //     role: decodedUser.role,
//   //     position: decodedUser.position,
//   //   });

//   //   setAuthState({ isLoading: false });
//   // }, [setUser]);

//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const token = localStorage.getItem("access_token");

//         if (!token || isTokenExpired(token)) {
//           const refreshData = await refreshAccessToken();

//           setUser(refreshData.user);
//           setAuthState({ isLoading: false });
//           return;
//         }

//         const decodedUser = decodeJwt(token);

//         if (!decodedUser) {
//           throw new Error("Invalid token");
//         }

//         setUser({
//           id: decodedUser.id,
//           email: decodedUser.email,
//           role: decodedUser.role,
//           position: decodedUser.position,
//         });

//         setAuthState({ isLoading: false });
//       } catch {
//         localStorage.removeItem("access_token");
//         setUser(null);
//         setAuthState({ isLoading: false });
//       }
//     };

//     checkAuth();
//   }, [setUser]);

//   if (authState.isLoading) {
//     return <SpinnerComponent />;
//   }

//   const isAuthenticated = !!user;

//   return (
//     <ApolloProvider client={apolloClient}>
//       <SocketProvider>
//         <UpdateToast />

//         <ToastContainer
//           position="bottom-right"
//           style={{ width: 340 }}
//           newestOnTop
//           closeOnClick={false}
//           pauseOnHover
//           draggable={false}
//           theme="light"
//         />

//         <Routes>
//           <Route
//             path="/login"
//             element={
//               isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />
//             }
//           />

//           <Route
//             path="/"
//             element={
//               isAuthenticated ? (
//                 <HomeScreen />
//               ) : (
//                 <Navigate to="/login" replace />
//               )
//             }
//           />

//           <Route
//             path="admin"
//             element={
//               isAuthenticated && user?.role === "ADMIN" ? (
//                 <AdminScreen />
//               ) : (
//                 <Navigate to="/" replace />
//               )
//             }
//           />

//           <Route path="vehicleScan/:id" element={<VehicleScan />} />

//           <Route
//             path="vehicleReturnScreen/:id"
//             element={
//               isAuthenticated ? (
//                 <VehicleReturnScreen />
//               ) : (
//                 <Navigate to="/login" replace />
//               )
//             }
//           />

//           <Route
//             path="vehicleRefueScreen/:id"
//             element={
//               isAuthenticated ? (
//                 <VehicleRefueScreen />
//               ) : (
//                 <Navigate to="/login" replace />
//               )
//             }
//           />

//           <Route
//             path="register"
//             element={
//               isAuthenticated ? <Navigate to="/" replace /> : <RegisterScreen />
//             }
//           />

//           <Route
//             path="forgotPassword"
//             element={
//               isAuthenticated ? (
//                 <Navigate to="/" replace />
//               ) : (
//                 <ForgotPasswordScreen />
//               )
//             }
//           />

//           <Route path="*" element={<>404</>} />
//         </Routes>
//       </SocketProvider>
//     </ApolloProvider>
//   );
// }

import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AppProvider from "./AppProvider";
import { SpinnerComponent } from "./components";
import UpdateToast from "./components/UpdateToast";
import { refreshAccessToken } from "./grapql/apolloClient";
import { SocketProvider } from "./providers/SocketProvider";

import {
  AdminScreen,
  ForgotPasswordScreen,
  HomeScreen,
  LoginScreen,
  RegisterScreen,
  VehicleRefueScreen,
  VehicleReturnScreen,
} from "./screens";

import VehicleScan from "./screens/vehicle/VehicleScan";
import { useUserStore } from "./zustand";

function decodeJwt(token: string): any | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const decoded = decodeJwt(token);
  if (!decoded?.exp) return true;

  return decoded.exp * 1000 < Date.now();
}

export default function App() {
  const { user, setUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        let token = localStorage.getItem("access_token");

        if (!token || isTokenExpired(token)) {
          token = await refreshAccessToken();
        }

        const decodedUser = decodeJwt(token);

        if (!decodedUser) {
          throw new Error("Invalid token");
        }

        setUser({
          id: decodedUser.id,
          email: decodedUser.email,
          role: decodedUser.role,
          position: decodedUser.position,
        });
      } catch {
        localStorage.removeItem("access_token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [setUser]);

  if (isLoading) {
    return <SpinnerComponent />;
  }

  const isAuthenticated = !!user;

  return (
    <SocketProvider>
      <AppProvider>
        <UpdateToast />

        <ToastContainer
          position="bottom-right"
          style={{ width: 340 }}
          newestOnTop
          closeOnClick={false}
          pauseOnHover
          draggable={false}
          theme="light"
        />

        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />
            }
          />

          <Route
            path="/"
            element={
              isAuthenticated ? (
                <HomeScreen />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/admin"
            element={
              isAuthenticated && user?.role === "ADMIN" ? (
                <AdminScreen />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route path="/vehicleScan/:id" element={<VehicleScan />} />

          <Route
            path="/vehicleReturnScreen/:id"
            element={
              isAuthenticated ? (
                <VehicleReturnScreen />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/vehicleRefueScreen/:id"
            element={
              isAuthenticated ? (
                <VehicleRefueScreen />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/register"
            element={
              isAuthenticated ? <Navigate to="/" replace /> : <RegisterScreen />
            }
          />

          <Route
            path="/forgotPassword"
            element={
              isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <ForgotPasswordScreen />
              )
            }
          />

          <Route path="*" element={<>404</>} />
        </Routes>
      </AppProvider>
    </SocketProvider>
  );
}
