import { useMutation } from "@apollo/client/react";
import axios from "axios";
import { Logout } from "iconsax-react";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoadingOverlay, SpinnerComponent } from "../../components";
import {
  handleToastError,
  handleToastSuccess,
} from "../../constants/handleToast";
import { apolloClient } from "../../grapql/apolloClient";
import {
  APPROVE_BORROW_REQUEST,
  APPROVE_REFUEL_REQUEST,
  APPROVE_RETURN_REQUEST,
  REJECT_BORROW_REQUEST,
  REJECT_REFUEL_REQUEST,
  REJECT_RETURN_REQUEST,
} from "../../grapql/query";
import {
  useBorrowReqStore,
  useRefuelReqStore,
  useReturnReqStore,
  useUserStore,
  useVehicleStore,
} from "../../zustand";
import VehicleItem from "../vehicle/VehicleItem";

export default function AdminScreen() {
  const navigate = useNavigate();
  const { setUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingOverlay, setLoadingOverlay] = useState(false);

  const { borrowReqs } = useBorrowReqStore();
  const { returnReqs } = useReturnReqStore();
  const { refuelReqs } = useRefuelReqStore();
  const { vehicles } = useVehicleStore();

  const [approveBorrowRequest] = useMutation(APPROVE_BORROW_REQUEST);
  const [rejectBorrowRequest] = useMutation(REJECT_BORROW_REQUEST);
  const [approveReturnRequest] = useMutation(APPROVE_RETURN_REQUEST);
  const [rejectReturnRequest] = useMutation(REJECT_RETURN_REQUEST);
  const [approveRefuelRequest] = useMutation(APPROVE_REFUEL_REQUEST);
  const [rejectRefuelRequest] = useMutation(REJECT_REFUEL_REQUEST);

  const stats = [
    {
      title: "Tổng Số Xe",
      value: vehicles?.length,
      icon: "bi bi-car-front-fill",
      bg: "primary",
    },
    {
      title: "Xe Đang Dùng",
      value: vehicles?.filter((v: any) => v.status === "borrowed").length,
      icon: "bi bi-car-front",
      bg: "warning",
    },
    {
      title: "Xe Đang Bảo Trì",
      value: vehicles?.filter((v: any) => v.status === "maintenance").length,
      icon: "bi bi-wrench-adjustable-circle-fill",
      bg: "danger",
    },
  ];
  const requests: any[] = [...borrowReqs, ...returnReqs, ...refuelReqs];

  const handleLogout = async () => {
    setIsLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/logout",
        {},
        {
          withCredentials: true,
        },
      );

      localStorage.removeItem("access_token");

      setUser(null);

      await apolloClient.clearStore();

      handleToastSuccess("Đăng xuất tài khoản thành công!");

      navigate("/login", { replace: true });
    } catch (error) {
      handleToastError("Đăng xuất tài khoản thất bại!");
      console.error("Error signing out:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // const handleApprove = async (item: any) => {
  //   setLoadingOverlay(true);

  //   try {
  //     const res: any = await approveBorrowRequest({
  //       variables: {
  //         id: Number(item.id),
  //       },
  //     });

  //     handleToastSuccess(
  //       res.data?.approveBorrowRequest?.message ||
  //         "Duyệt yêu cầu mượn xe thành công",
  //     );

  //     console.log("approve success:", res.data);
  //   } catch (error: any) {
  //     console.error("approve error:", error);

  //     const message =
  //       error?.graphQLErrors?.[0]?.message ||
  //       error?.networkError?.message ||
  //       error?.message ||
  //       "Có lỗi xảy ra";

  //     handleToastError(message);
  //   } finally {
  //     setLoadingOverlay(false);
  //   }
  // };

  const handleApproveAction = async ({
    item,
    action,
    fallbackMessage,
  }: {
    item: any;
    action: Function;
    fallbackMessage: string;
  }) => {
    setLoadingOverlay(true);

    try {
      const res: any = await action({
        variables: {
          id: Number(item.id),
        },
      });

      handleToastSuccess(
        res?.data &&
          Object.values(res.data)[0] &&
          (Object.values(res.data)[0] as any)?.message
          ? (Object.values(res.data)[0] as any).message
          : fallbackMessage,
      );

      console.log("approve success:", res.data);
    } catch (error: any) {
      console.error("approve error:", error);

      const message =
        error?.graphQLErrors?.[0]?.message ||
        error?.networkError?.message ||
        error?.message ||
        "Có lỗi xảy ra";

      handleToastError(message);
    } finally {
      setLoadingOverlay(false);
    }
  };

  // const handleReject = async (item: any) => {
  //   setLoadingOverlay(true);

  //   try {
  //     const res: any = await rejectBorrowRequest({
  //       variables: {
  //         id: Number(item.id),
  //       },
  //     });

  //     handleToastSuccess(
  //       res.data?.rejectBorrowRequest?.message ||
  //         "Từ chối yêu cầu mượn xe thành công",
  //     );

  //     console.log("reject success:", res.data);
  //   } catch (error: any) {
  //     console.error("reject error:", error);

  //     const message =
  //       error?.graphQLErrors?.[0]?.message ||
  //       error?.networkError?.message ||
  //       error?.message ||
  //       "Có lỗi xảy ra";

  //     handleToastError(message);
  //   } finally {
  //     setLoadingOverlay(false);
  //   }
  // };

  const handleReject = async (item: any) => {
    setLoadingOverlay(true);

    try {
      let res: any;

      if (item.type === "BORROW") {
        res = await rejectBorrowRequest({
          variables: { id: Number(item.id) },
        });
      }

      if (item.type === "RETURN") {
        res = await rejectReturnRequest({
          variables: { id: Number(item.id) },
        });
      }

      if (item.type === "REFUEL") {
        console.log('item: ', item)
        res = await rejectRefuelRequest({
          variables: { id: Number(item.id) },
        });
      }

      const message =
        res?.data?.rejectBorrowRequest?.message ||
        res?.data?.rejectReturnRequest?.message ||
        res?.data?.rejectRefuelRequest?.message ||
        "Từ chối yêu cầu thành công";

      handleToastSuccess(message);
    } catch (error: any) {
      const message =
        error?.graphQLErrors?.[0]?.message ||
        error?.networkError?.message ||
        error?.message ||
        "Có lỗi xảy ra";

      handleToastError(message);
    } finally {
      setLoadingOverlay(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container-fluid" style={{ maxWidth: "1400px" }}>
        <div className="card border-0 shadow-sm overflow-hidden">
          {/* QUẢN LÝ XE & XĂNG */}
          <div className="card-header bg-primary bg-gradient text-white border-0 py-3 px-4">
            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
              <div
                className="d-flex align-items-center px-3 text-white fw-semibold"
                style={{
                  cursor: "pointer",
                }}
                onClick={() => navigate(-1)}
              >
                <ChevronLeft size={22} className="me-2" />
                Quay lại
              </div>
              <h1 className="h2 mb-0 fw-bold">Quản Lý Xe &amp; Xăng</h1>

              <div className="d-flex flex-wrap align-items-center gap-3">
                <div className="d-flex align-items-center gap-2">
                  <img
                    src="https://cdn2.tuoitre.vn/471584752817336320/2024/3/26/1-1711423508796970706783.jpg"
                    alt="Admin"
                    className="rounded-circle border"
                    width="40"
                    height="40"
                    style={{
                      objectFit: "cover",
                    }}
                  />
                  <span className="fw-semibold">Xin chào, Admin!</span>
                </div>

                <button className="btn">
                  <div
                    style={{
                      position: "absolute",
                      right: 16,
                      top: 16,
                      padding: 6,
                      borderRadius: 10,
                      cursor: "pointer",
                    }}
                    onClick={handleLogout}
                  >
                    {isLoading ? (
                      <SpinnerComponent />
                    ) : (
                      <Logout size={32} color="#FFFFFF" variant="Bold" />
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="card-body p-4 bg-body-tertiary">
            <div className="row g-4 mb-4">
              {stats.map((item) => (
                <div className="col-12 col-md-6 col-xl-4" key={item.title}>
                  <div
                    className={`card border-0 shadow-sm text-white bg-${item.bg} h-100`}
                  >
                    <div className="card-body d-flex align-items-center gap-3 p-4">
                      <i className={`${item.icon} display-4`}></i>
                      <div>
                        <div className="fs-4 fw-semibold">{item.title}</div>
                        <div className="display-5 fw-bold lh-1">
                          {item.value}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="row g-4 mb-4">
              {/* BÊN TRÁI: DANH SÁCH XE */}
              <div className="col-12 col-xl-8">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                    <h2 className="h4 mb-0 fw-bold">Danh Sách Xe</h2>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Xe</th>
                          <th>Biển Số</th>
                          <th>Số Km</th>
                          <th>Xăng</th>
                          <th>Trạng Thái</th>
                          <th>Người Dùng</th>
                          <th>Mục Đích</th>
                        </tr>
                      </thead>

                      <tbody>
                        {vehicles?.map((item: any, ind: number) => (
                          <VehicleItem item={item} key={ind} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* BÊN PHẢI: DANH SÁCH YÊU CẦU */}
              <div className="col-12 col-xl-4">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                    <h2 className="h4 mb-0 fw-bold">Yêu cầu cần xử lý</h2>
                    <span className="badge text-bg-primary">
                      {requests.filter((v) => v.status === "PENDING").length}
                    </span>
                  </div>
                  <div
                    className="card-body p-0"
                    style={{ overflowY: "scroll", height: "50%" }}
                  >
                    {requests.filter((v) => v.status === "PENDING").length >
                    0 ? (
                      <div className="list-group list-group-flush">
                        {requests
                          .filter((v) => v.status === "PENDING")
                          .map((item, index) => (
                            <div
                              key={`request-${index}`}
                              className="list-group-item px-3 py-3"
                            >
                              {/* ROW TRÊN: chia trái - phải */}
                              <div className="d-flex justify-content-between align-items-start gap-3">
                                {/* BÊN TRÁI: THÔNG TIN XE */}
                                <div>
                                  <div className="fw-bold">
                                    {item.vehicle?.name}
                                  </div>
                                  <div className="small text-muted">
                                    {item.vehicle?.plate}
                                  </div>
                                </div>

                                {/* BÊN PHẢI: YÊU CẦU */}
                                <div className="small text-muted">
                                  {item.requestedBy?.fullName}
                                </div>
                                <div className="text-end">
                                  <span
                                    className={`badge mb-1 ${
                                      item.type === "BORROW"
                                        ? "text-bg-primary"
                                        : item.type === "RETURN"
                                          ? "text-bg-success"
                                          : "text-bg-warning"
                                    }`}
                                  >
                                    {item.type === "BORROW"
                                      ? "Mượn xe"
                                      : item.type === "RETURN"
                                        ? "Trả xe"
                                        : "Đổ xăng"}
                                  </span>
                                </div>
                              </div>
                              <div>
                                <p>{item.reason || item.note}</p>
                              </div>

                              {/* BUTTON BÊN DƯỚI */}
                              <div className="d-flex gap-2 mt-3">
                                <button
                                  className="btn btn-success btn-sm flex-fill"
                                  onClick={() =>
                                    handleApproveAction({
                                      item,
                                      action:
                                        item.type === "BORROW"
                                          ? approveBorrowRequest
                                          : item.type === "RETURN"
                                            ? approveReturnRequest
                                            : approveRefuelRequest,
                                      fallbackMessage: `Duyệt yêu cầu ${item.type === "BORROW" ? "mượn" : item.type === "RETURN" ? "trả" : "đổ xăng"} xe thành công`,
                                    })
                                  }
                                >
                                  Duyệt
                                </button>

                                <button
                                  className="btn btn-danger btn-sm flex-fill"
                                  onClick={() => handleReject(item)}
                                >
                                  Từ chối
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-muted">
                        Không có yêu cầu nào
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* <div className="row g-4">
              <div className="col-12 col-xl-12">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-white py-3">
                    <h2 className="h4 mb-0 fw-bold">Nhật Ký Đổ Xăng</h2>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Xe</th>
                          <th>Nhân Viên</th>
                          <th>Lít Xăng</th>
                          <th>Chi Phí</th>
                          <th>Ngày</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fuelLogs.map((item, index) => (
                          <tr key={index}>
                            <td className="fw-semibold">{item.vehicle}</td>
                            <td>{item.employee}</td>
                            <td>{item.liters}</td>
                            <td>{item.cost}</td>
                            <td>{item.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      <LoadingOverlay show={loadingOverlay} />
    </div>
  );
}
