// contexts/AuthContext.jsx
"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Config from "@/config/config";
import { getFullImageUrl } from "@/utils/imageUrl";

const AuthContext = createContext();

/** مسیر بعد از ورود — /school قدیمی → /profile */
function resolveSafeNext(raw) {
  if (!raw || typeof raw !== "string") return "/";
  const next = raw.trim();
  if (!next.startsWith("/") || next.startsWith("//")) return "/";

  if (next === "/school" || next.startsWith("/school?")) {
    const q = next.includes("?") ? next.slice(next.indexOf("?")) : "";
    return `/profile${q}`;
  }
  if (next.startsWith("/school/teacher")) return "/profile?tab=teacher";
  if (next.startsWith("/school/student")) return "/profile?tab=students";
  if (next.startsWith("/school/counselor")) return "/profile?tab=counselor";
  if (next.startsWith("/school/teachers/")) {
    const slug = next.slice("/school/teachers/".length).split(/[?#]/)[0];
    return slug ? `/teachers/${slug}` : "/teachers";
  }
  if (next.startsWith("/school/counselors/")) {
    const slug = next.slice("/school/counselors/".length).split(/[?#]/)[0];
    return slug ? `/counselors/${slug}` : "/counselors";
  }
  if (next.startsWith("/school/") || next.startsWith("/school#")) {
    return "/profile";
  }
  return next;
}

// ✅ لیست کامل مسیرهای عمومی
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/splash",
  "/news",
  "/news/",
  "/about",
  "/about/",
  "/contact",
  "/contact/",
  "/services",
  "/services/",
  "/projects",
  "/projects/",
  "/jobs",
  "/jobs/",
  "/companies",
  "/companies/",
  "/shop",
  "/shop/",
  "/bazar2",
  "/bazar2/",
  "/gharardad",
  "/gharardad/",
  "/mosharekat",
  "/mosharekat/",
  "/wechsler",
  "/wechsler/",
  "/cart",
  "/cart/",
  "/booking",
  "/booking/",
  "/repairs",
  "/repairs/",
  "/festival",
  "/festival/",
  "/tirpark",
  "/tirpark/",
  "/faq",
  "/faq/",
  "/teachers",
  "/counselors",
];

// ✅ بررسی مسیر عمومی
const isPublicPath = (pathname) => {
  if (!pathname) return false;

  if (PUBLIC_PATHS.includes(pathname)) return true;

  if (pathname.startsWith("/news/")) return true;
  if (pathname.startsWith("/jobs/")) return true;
  if (pathname.startsWith("/companies/")) return true;
  if (pathname.startsWith("/shop/")) return true;
  if (pathname.startsWith("/bazar2")) return true;
  if (pathname.startsWith("/gharardad")) return true;
  if (pathname.startsWith("/mosharekat")) return true;
  if (pathname.startsWith("/wechsler")) return true;
  if (pathname.startsWith("/cart")) return true;
  if (pathname.startsWith("/booking")) return true;
  if (pathname.startsWith("/repairs")) return true;
  if (pathname.startsWith("/festival")) return true;
  if (pathname.startsWith("/tirpark")) return true;
  if (pathname.startsWith("/faq")) return true;
  if (pathname.startsWith("/teachers")) return true;
  if (pathname.startsWith("/counselors")) return true;

  const dynamicPatterns = [
    "/about/",
    "/contact/",
    "/services/",
    "/projects/",
  ];

  for (const pattern of dynamicPatterns) {
    if (pathname.startsWith(pattern)) return true;
  }

  return false;
};

// ✅ ساخت آبجکت کاربر با URL کامل تصویر
const buildUserObject = (data, tokens = {}) => {
  if (!data) return null;

  return {
    accessToken: tokens.accessToken || data.accessToken,
    refreshToken: tokens.refreshToken || data.refreshToken,
    id: data.id,
    mobile: data.mobile,
    first_name: data.first_name || "",
    last_name: data.last_name || "",
    display_name: data.display_name || "کاربر محترم",
    email: data.email || "",
    is_staff: data.is_staff || false,
    is_superuser: data.is_superuser || false,
    is_active: data.is_active !== undefined ? data.is_active : true,
    status: data.status || "active",
    image: getFullImageUrl(data.image), // ✅ تبدیل به URL کامل
    date_joined: data.date_joined || null,
  };
};

export const AuthProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ✅ stateهای وضعیت کارمندی
  const [isEmployee, setIsEmployee] = useState(false);
  const [employeeData, setEmployeeData] = useState(null);
  const [checkingEmployee, setCheckingEmployee] = useState(true);
  const [permissions, setPermissions] = useState([]);

  const isRefreshing = useRef(false);
  const failedQueue = useRef([]);

  const processQueue = useCallback((error, token = null) => {
    failedQueue.current.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    failedQueue.current = [];
  }, []);

  // ============================================
  // ✅ رفرش توکن
  // ============================================
  const refreshAccessToken = useCallback(async (refreshToken) => {
    try {
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const apiUrl = Config.endpoints.login("refreshToken");
      const response = await axios.post(
        apiUrl,
        { refresh: refreshToken },
        { _isAuthRequest: true }
      );

      const newAccessToken =
        response.data?.access_token || response.data?.access;
      const newRefreshToken =
        response.data?.refresh_token || response.data?.refresh || refreshToken;

      if (!newAccessToken) {
        throw new Error("Failed to refresh access token");
      }

      localStorage.setItem("accessToken", newAccessToken);
      if (newRefreshToken) {
        localStorage.setItem("refreshToken", newRefreshToken);
      }

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (err) {
      console.error("Error refreshing access token:", err);
      throw err;
    }
  }, []);

  // ============================================
  // ✅ دریافت پروفایل
  // ============================================
  const fetchUserProfile = useCallback(async (accessToken) => {
    try {
      const apiUrl = Config.endpoints.profile();
      console.log("Fetching profile from:", apiUrl);

      const response = await axios.get(apiUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        _isAuthRequest: true,
      });

      console.log("Profile response:", response.data);

      const userData = response.data?.data || response.data;
      return userData;
    } catch (err) {
      console.error("Error fetching user profile:", err);
      console.error("Error response:", err.response?.data);
      throw err;
    }
  }, []);

  // ============================================
  // ✅ بررسی وضعیت کارمندی
  // ============================================
  const checkEmployeeStatus = useCallback(async (token) => {
    try {
      setCheckingEmployee(true);

      if (!token) {
        token = localStorage.getItem("accessToken");
      }

      if (!token) {
        setCheckingEmployee(false);
        setIsEmployee(false);
        setEmployeeData(null);
        setPermissions([]);
        return false;
      }

      const apiUrl = Config.endpoints.karmandan.checkEmployee();
      console.log("Checking employee status at:", apiUrl);

      const response = await axios.get(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
        _isAuthRequest: true,
      });

      console.log("Employee check response:", response.data);

      if (response.data && response.data.is_employee === true) {
        setIsEmployee(true);
        setEmployeeData(response.data);

        const perms = response.data.permissions || [];
        setPermissions(perms);

        try {
          localStorage.setItem("employeeData", JSON.stringify(response.data));
          localStorage.setItem("permissions", JSON.stringify(perms));
        } catch (e) {
          // ignore
        }

        return true;
      } else {
        setIsEmployee(false);
        setEmployeeData(null);
        setPermissions([]);
        localStorage.removeItem("employeeData");
        localStorage.removeItem("permissions");
        return false;
      }
    } catch (error) {
      console.error("Error checking employee status:", error);
      console.error("Error response:", error.response?.data);
      setIsEmployee(false);
      setEmployeeData(null);
      setPermissions([]);
      localStorage.removeItem("employeeData");
      localStorage.removeItem("permissions");
      return false;
    } finally {
      setCheckingEmployee(false);
    }
  }, []);

  // ============================================
  // ✅ بررسی دسترسی
  // ============================================
  const hasPermission = useCallback(
    (permission) => {
      if (!permission) return false;
      if (user?.is_superuser) return true;
      if (permissions.includes("all")) return true;
      return permissions.includes(permission);
    },
    [permissions, user]
  );

  const hasSection = hasPermission;

  const assignedSections = Array.isArray(employeeData?.departments)
    ? employeeData.departments
    : [];

  const canManageEmployees =
    !!user?.is_superuser ||
    !!user?.is_staff ||
    hasPermission("users") ||
    (employeeData?.access_level ?? 0) >= 3;

  // ============================================
  // ✅ اعتبارسنجی توکن‌ها
  // ============================================
  const validateAndRefreshTokens = useCallback(async () => {
    if (typeof window === "undefined") return null;

    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    console.log(
      "Validating tokens - access:",
      !!accessToken,
      "refresh:",
      !!refreshToken
    );

    if (!accessToken && !refreshToken) {
      return null;
    }

    let validAccessToken = accessToken;
    let activeRefreshToken = refreshToken;

    if (!accessToken && refreshToken) {
      try {
        const refreshedTokens = await refreshAccessToken(refreshToken);
        validAccessToken = refreshedTokens.accessToken;
        activeRefreshToken = refreshedTokens.refreshToken || refreshToken;
      } catch (err) {
        console.error("Failed to refresh token:", err);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        return null;
      }
    }

    if (validAccessToken) {
      try {
        const userProfile = await fetchUserProfile(validAccessToken);
        return {
          accessToken: validAccessToken,
          refreshToken: activeRefreshToken,
          user: userProfile,
        };
      } catch (err) {
        const status = err.response?.status;
        if (status === 401 && activeRefreshToken) {
          try {
            const refreshedTokens = await refreshAccessToken(activeRefreshToken);
            const newAccessToken = refreshedTokens.accessToken;
            activeRefreshToken =
              refreshedTokens.refreshToken || activeRefreshToken;
            const userProfile = await fetchUserProfile(newAccessToken);

            return {
              accessToken: newAccessToken,
              refreshToken: activeRefreshToken,
              user: userProfile,
            };
          } catch (refreshErr) {
            console.error("Failed to refresh expired token:", refreshErr);
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            return null;
          }
        }
        // فقط شکست قطعی احراز هویت توکن را پاک کند — خطای شبکه/۵۰۰ نباید لاگ‌اوت کند
        if (status === 401 || status === 403) {
          console.error("Authentication failed:", err);
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          return null;
        }
        console.error("Profile fetch failed (keeping session):", err);
        return null;
      }
    }

    return null;
  }, [refreshAccessToken, fetchUserProfile]);

  // ============================================
  // ✅ ورود
  // ============================================
  const login = useCallback(
    async (mobile, code) => {
      try {
        setLoading(true);

        const apiUrl = Config.endpoints.login("verifyCode");
        console.log("Verifying code at:", apiUrl);

        const response = await axios.post(apiUrl, { mobile, code });
        console.log("Verify response:", response.data);

        if (response.status === 200 && response.data.status === "ok") {
          const accessToken = response.data.access_token;
          const refreshToken = response.data.refresh_token;

          console.log(
            "Tokens received - access:",
            !!accessToken,
            "refresh:",
            !!refreshToken
          );

          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("refreshToken", refreshToken);

          try {
            const userProfile = await fetchUserProfile(accessToken);
            console.log("User profile after login:", userProfile);

            // ✅ استفاده از buildUserObject برای تبدیل URL تصویر
            setUser(
              buildUserObject(userProfile, { accessToken, refreshToken })
            );
            setIsAuthenticated(true);

            await checkEmployeeStatus(accessToken);

            setLoading(false);
            {
              const next = new URLSearchParams(window.location.search).get("next");
              router.push(resolveSafeNext(next));
            }
            return { success: true, user: userProfile };
          } catch (profileError) {
            console.error("Error fetching profile after login:", profileError);
            setUser(
              buildUserObject(
                {
                  id: response.data.user_id || response.data.user?.id,
                  mobile: mobile,
                  display_name: "کاربر محترم",
                },
                { accessToken, refreshToken }
              )
            );
            setIsAuthenticated(true);

            await checkEmployeeStatus(accessToken);

            setLoading(false);
            {
              const next = new URLSearchParams(window.location.search).get("next");
              router.push(resolveSafeNext(next));
            }
            return { success: true };
          }
        }

        setLoading(false);
        return {
          success: false,
          message: response.data?.message || "خطا در تایید کد",
        };
      } catch (error) {
        console.error("Login error:", error);
        console.error("Error response:", error.response?.data);
        setLoading(false);
        return {
          success: false,
          message: error.response?.data?.message || "خطا در ورود",
        };
      }
    },
    [router, fetchUserProfile, checkEmployeeStatus]
  );

  // ============================================
  // ✅ خروج
  // ============================================
  const logout = useCallback(async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (accessToken && refreshToken) {
        const apiUrl = Config.endpoints.login("logout");
        await axios.post(
          apiUrl,
          { refresh_token: refreshToken },
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            _isAuthRequest: true,
          }
        );
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("employeeData");
      localStorage.removeItem("permissions");
      setUser(null);
      setIsAuthenticated(false);
      setIsEmployee(false);
      setEmployeeData(null);
      setPermissions([]);
      router.push("/login");
    }
  }, [router]);

  // ============================================
  // ✅ ارسال OTP
  // ============================================
  const sendOtp = useCallback(async (mobile) => {
    try {
      const apiUrl = Config.endpoints.login("sendOtp");
      console.log("Sending OTP to:", apiUrl);

      const response = await axios.post(
        apiUrl,
        { mobile },
        { timeout: 20000, _isAuthRequest: true },
      );
      console.log("Send OTP response:", response.data);

      const data = response.data || {};
      const debugOtp =
        data.debug_otp != null && String(data.debug_otp).trim()
          ? String(data.debug_otp).trim()
          : null;
      // در پروداکشن کد را از پیام ننشان بده؛ در لوکال اگر debug_otp آمد همان را نگه دار
      let safeMessage = String(data.message || "");
      if (!debugOtp) {
        safeMessage = safeMessage
          .replace(/(?:کد\s*(?:موقت|تایید)?[^\d]{0,20})?\b\d{4}\b/g, "")
          .replace(/\s{2,}/g, " ")
          .trim();
      }
      // کد قبلی هنوز معتبر است — برو به مرحلهٔ ورود کد
      if (data.status === "ok" || data.status === "failed") {
        return {
          success: true,
          message:
            safeMessage ||
            (data.status === "failed"
              ? "کد قبلی هنوز معتبر است"
              : "کد تایید ارسال شد"),
          waitTime: data.wait_time || 0,
          smsSent: data.sms_sent !== false,
          debugOtp,
        };
      }
      return {
        success: false,
        message: data.message || "خطا در ارسال کد تایید",
      };
    } catch (error) {
      console.error("Send OTP error:", error);
      console.error("Error response:", error.response?.data);
      const data = error.response?.data || {};
      const waitTime = Number(data.wait_time) || 0;

      // کد قبلی هنوز معتبر است (معمولاً HTTP 400 + status:failed)
      if (data.status === "failed" || (waitTime > 0 && error.response?.status === 400)) {
        return {
          success: true,
          alreadySent: true,
          message:
            data.message ||
            "شما به تازگی پیامکی دریافت کرده‌اید. کد شما هنوز معتبر است.",
          waitTime,
        };
      }

      // محدودیت تعداد درخواست
      if (error.response?.status === 429 || waitTime > 0) {
        return {
          success: false,
          alreadySent: false,
          message:
            data.message ||
            "تعداد درخواست‌ها زیاد است. لطفاً کمی صبر کنید.",
          waitTime,
        };
      }

      const apiHint =
        !error.response && Config.baseUrl
          ? ` — اتصال به API برقرار نشد (${Config.baseUrl})`
          : "";
      return {
        success: false,
        message:
          (data.message || "خطا در ارسال کد تایید") + apiHint,
        waitTime: 0,
      };
    }
  }, []);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("accessToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  // ============================================
  // ✅ مقداردهی اولیه
  // ============================================
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      const authData = await validateAndRefreshTokens();

      if (authData) {
        console.log("Auth data received:", authData.user);
        // ✅ استفاده از buildUserObject
        setUser(
          buildUserObject(authData.user, {
            accessToken: authData.accessToken,
            refreshToken: authData.refreshToken,
          })
        );
        setIsAuthenticated(true);

        await checkEmployeeStatus(authData.accessToken);
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setIsEmployee(false);
        setEmployeeData(null);
        setPermissions([]);
      }

      setLoading(false);
    };

    initializeAuth();
  }, [validateAndRefreshTokens, checkEmployeeStatus]);

  // ============================================
  // ✅ محافظت از مسیرها
  // ============================================
  useEffect(() => {
    if (typeof window === "undefined" || loading) return;

    const pathname = window.location.pathname || "/";
    const isPublic = isPublicPath(pathname);

    if (isPublic) {
      return;
    }

    if (!isPublic && !isAuthenticated) {
      const next = `${pathname}${window.location.search || ""}`;
      const q =
        next && next !== "/"
          ? `?next=${encodeURIComponent(next)}`
          : "";
      router.replace(`/login${q}`);
      return;
    }

    if (isAuthenticated && pathname === "/login") {
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(resolveSafeNext(next));
    }
  }, [isAuthenticated, loading, router]);

  // ============================================
  // ✅ Interceptors
  // ============================================
  useEffect(() => {
    if (typeof window === "undefined") return;

    // ✅ Interceptor درخواست
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        try {
          const url = String(config.url || "");
          const isNewsUpload =
            url.includes("/news/upload") || url.includes("/news/upload-");
          const isPublicEndpoint =
            (!isNewsUpload && url.includes("/news")) ||
            url.includes("/about") ||
            url.includes("/contact") ||
            url.includes("/services") ||
            url.includes("/projects");

          if (isPublicEndpoint && !config._isAuthRequest) {
            return config;
          }

          const token = localStorage.getItem("accessToken");
          if (token && !config._isAuthRequest) {
            config.headers = config.headers || {};
            if (!config.headers.Authorization) {
              config.headers.Authorization = `Bearer ${token}`;
            }
          }
        } catch (e) {}
        return config;
      },
      (error) => Promise.reject(error)
    );

    // ✅ Interceptor پاسخ
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (
          !originalRequest ||
          !error.response ||
          error.response.status !== 401
        ) {
          return Promise.reject(error);
        }

        if (originalRequest._isAuthRequest) {
          return Promise.reject(error);
        }

        // درخواست بدون توکن — نشست را خراب نکن (مثلاً قبل از اتمام لود اوت)
        const hasToken =
          !!localStorage.getItem("accessToken") ||
          !!localStorage.getItem("refreshToken");
        if (!hasToken) {
          return Promise.reject(error);
        }

        if (originalRequest._retry) {
          return Promise.reject(error);
        }
        originalRequest._retry = true;

        if (isRefreshing.current) {
          return new Promise((resolve, reject) => {
            failedQueue.current.push({ resolve, reject });
          })
            .then((token) => {
              if (token) {
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return axios(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        isRefreshing.current = true;

        try {
          const refreshToken = localStorage.getItem("refreshToken");
          if (!refreshToken) {
            throw new Error("No refresh token");
          }

          const authData = await validateAndRefreshTokens();

          if (!authData || !authData.accessToken) {
            throw new Error("Unable to refresh access token");
          }

          // ✅ استفاده از buildUserObject
          setUser(
            buildUserObject(authData.user, {
              accessToken: authData.accessToken,
              refreshToken: authData.refreshToken,
            })
          );
          setIsAuthenticated(true);

          await checkEmployeeStatus(authData.accessToken);

          processQueue(null, authData.accessToken);

          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${authData.accessToken}`;
          return axios(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);

          setUser(null);
          setIsAuthenticated(false);
          setIsEmployee(false);
          setEmployeeData(null);
          setPermissions([]);
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("employeeData");
          localStorage.removeItem("permissions");

          const pathname = window.location.pathname || "/";
          const isPublic = isPublicPath(pathname);

          if (!isPublic) {
            router.replace("/login");
          }

          return Promise.reject(refreshError);
        } finally {
          isRefreshing.current = false;
        }
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [router, validateAndRefreshTokens, processQueue, checkEmployeeStatus]);

  // Merge local profile fields into auth user (instant UI after save/upload).
  const patchUser = useCallback((partial = {}) => {
    setUser((prev) => {
      if (!prev || !partial || typeof partial !== "object") return prev;
      const next = { ...prev, ...partial };
      if (Object.prototype.hasOwnProperty.call(partial, "image")) {
        const raw = partial.image;
        if (!raw) {
          next.image = null;
        } else {
          const full = getFullImageUrl(raw) || String(raw);
          const base = String(full).split("?")[0];
          next.image = `${base}?t=${Date.now()}`;
        }
      }
      return next;
    });
  }, []);

  // Re-fetch profile and apply to React state (needed after profile/image edits).
  const refreshUser = useCallback(
    async ({ bustImageCache = false } = {}) => {
      const authData = await validateAndRefreshTokens();
      if (!authData?.user) return null;

      let next = buildUserObject(authData.user, {
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
      });

      if (bustImageCache && next?.image) {
        const base = String(next.image).split("?")[0];
        next = { ...next, image: `${base}?t=${Date.now()}` };
      }

      setUser(next);
      setIsAuthenticated(true);
      return next;
    },
    [validateAndRefreshTokens]
  );

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    sendOtp,
    getAuthHeaders,
    refreshTokens: refreshUser,
    refreshUser,
    patchUser,
    isEmployee,
    employeeData,
    checkingEmployee,
    checkEmployeeStatus,
    permissions,
    hasPermission,
    hasSection,
    assignedSections,
    canManageEmployees,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};