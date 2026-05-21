import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  SectionComponent,
  SpaceComponent,
  SpinnerComponent,
  TextComponent,
} from "../../components";
import { colors } from "../../constants/colors";
import {
  handleToastError,
  handleToastSuccess,
} from "../../constants/handleToast";
import { sizes } from "../../constants/sizes";
import { validateEmail } from "../../constants/validateEmailPhone";
import { useUserStore } from "../../zustand";

export default function LoginScreen() {
  const navigate = useNavigate();
  const [disable, setDisable] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [remember, setRemember] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const { setUser } = useUserStore();

  useEffect(() => {
    if (form.email && validateEmail(form.email) && form.password) {
      setDisable(false);
    } else {
      setDisable(true);
    }
  }, [form]);

  const handleLogin = async () => {
    if (disable || isLoading) return;

    try {
      setIsLoading(true);

      const res = await axios.post(
        "http://localhost:5000/login",
        {
          email: form.email.trim(),
          password: form.password,
        },
        {
          withCredentials: true,
        },
      );

      const access_token = res.data?.access_token;
      const user = res.data?.user;

      if (!access_token || !user) {
        throw new Error("Login response không hợp lệ");
      }

      localStorage.setItem("access_token", access_token);
      setUser(user);

      handleToastSuccess(
        `Xin chào bạn ${user.fullName || ""} đăng nhập thành công!`,
      );

      navigate("/", { replace: true });
    } catch (error: any) {
      console.error("login error:", error);

      const message =
        error?.response?.data?.message ||
        "Đăng nhập thất bại, tài khoản hoặc mật khẩu không chính xác!";

      handleToastError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SectionComponent
      styles={{
        minHeight: "100vh",
        background: colors.primary,
        padding: "24px 12px",
      }}
    >
      <div className="container-fluid">
        <div className="row justify-content-center align-items-center min-vh-100 g-4">
          {/* Cột form */}
          <div className="col-12 col-lg-6 d-flex justify-content-center">
            <div
              className="w-100"
              style={{
                maxWidth: 520,
                background: colors.bacground,
                borderRadius: 16,
                padding: 24,
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
              }}
            >
              <TextComponent
                text="Đăng nhập"
                size={sizes.title}
                styles={{ fontWeight: "bold" }}
              />

              <SpaceComponent height={20} />

              <div className="w-100">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  id="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  type="email"
                  className="form-control"
                  placeholder="Nhập email"
                />
              </div>

              <SpaceComponent height={12} />

              <div className="w-100">
                <label htmlFor="password" className="form-label">
                  Mật khẩu
                </label>
                <input
                  id="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  type="password"
                  className="form-control"
                  placeholder="Nhập mật khẩu"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !disable) {
                      handleLogin();
                    }
                  }}
                />
              </div>

              <div className="form-check my-3">
                <input
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="form-check-input"
                  type="checkbox"
                  id="rememberLogin"
                />
                <label className="form-check-label" htmlFor="rememberLogin">
                  Ghi nhớ đăng nhập
                </label>
              </div>

              <button
                onClick={handleLogin}
                disabled={disable || isLoading}
                type="button"
                className="btn w-100"
                style={{
                  background: disable ? colors.gray : colors.orange,
                  borderColor: disable ? colors.gray : colors.orange,
                  color: "#fff",
                  fontWeight: "bold",
                  height: 44,
                }}
              >
                {isLoading ? <SpinnerComponent /> : "Đăng nhập"}
              </button>

              <div className="d-flex flex-column align-items-center mt-3">
                <Link to="/forgotPassword" className="text-decoration-none">
                  <TextComponent text="Quên mật khẩu?" size={sizes.bigText} />
                </Link>

                <SpaceComponent height={8} />

                <Link to="/register" className="text-decoration-none">
                  <TextComponent
                    text="Đăng ký tài khoản mới"
                    size={sizes.bigText}
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* Cột ảnh */}
          <div className="col-12 col-lg-6">
            <div
              className="w-100 h-100 overflow-hidden"
              style={{
                minHeight: 300,
                borderRadius: 16,
              }}
            >
              <img
                src="https://media-cdn-v2.laodong.vn/Storage/NewsPortal/2020/6/11/811760/Lion-2.jpg"
                alt="login-banner"
                className="img-fluid w-100 h-100"
                style={{
                  objectFit: "cover",
                  borderRadius: 16,
                  maxHeight: "80vh",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </SectionComponent>
  );
}
