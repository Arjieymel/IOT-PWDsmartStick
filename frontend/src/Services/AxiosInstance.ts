import axios from "axios";

const AxiosInstance = axios.create({ baseURL: "http://127.0.0.1:8000/api" });

AxiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const tokenPresent = !!token;

  // Ensure headers object exists (axios may not initialize it in some runtimes)
  config.headers = config.headers ?? {};

  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    config.headers["Content-Type"] = "multipart/form-data";
  } else {
    config.headers["Content-Type"] = "application/json";
  }

  console.log("[AxiosInstance] request", {
    url: config.url,
    tokenPresent,
    hasAuthHeader: Boolean((config.headers as any)["Authorization"]),
  });

  return config;
});

AxiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url;

    if (status === 401) {
      console.warn("[AxiosInstance] 401", { url, tokenPresent: !!localStorage.getItem("token") });
    }

    if (status && status !== 422) {
      console.error("Unexpected response error:", { url, status, error });
    }

    return Promise.reject(error);
  },
);

export default AxiosInstance;

