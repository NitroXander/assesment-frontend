import axios from "axios";
import { GenericErrorResponse } from "@/lib/resp-types";
import { clearUserEmail } from "@/lib/auth";

export type methodTypes = "post" | "get" | "put" | "delete";

export interface AxiosErrorResp {
  code?: string;
  config?: object;
  message: string;
  name?: string;
  request?: object;
  response?: {
    status: number;
    data: GenericErrorResponse;
  };
  status?: number;
  stack?: string;
}

const inflight = new Map<string, Promise<object>>();

function inflightKey(
  method: string,
  endpoint: string,
  data: object,
  contentType: string
): string | null {
  if (contentType === "multipart/form-data") return null;
  try {
    return `${method} ${endpoint} ${JSON.stringify(data ?? {})}`;
  } catch {
    return null;
  }
}

export async function apiRequest(
  method: methodTypes,
  endpoint: string,
  data: object,
  callBack: (response: object) => void,
  contentType = "application/json",
  timeoutMs?: number
) {
  const key = inflightKey(method, endpoint, data, contentType);
  if (key) {
    const existing = inflight.get(key);
    if (existing) {
      existing.then(
        (value) => callBack(value),
        (error: object) => callBack(error)
      );
      return existing;
    }
  }

  const task = sendRequest(method, endpoint, data, callBack, contentType, timeoutMs);
  task.catch(() => undefined);
  if (key) {
    inflight.set(key, task);
    task.finally(() => {
      if (inflight.get(key) === task) inflight.delete(key);
    });
  }
  return task;
}

function getBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.BACKEND_URL ||
    "http://localhost:5177/";
  return raw.endsWith("/") ? raw : `${raw}/`;
}

function sendRequest(
  method: methodTypes,
  endpoint: string,
  data: object,
  callBack: (response: object) => void,
  contentType = "application/json",
  timeoutMs?: number
): Promise<object> {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  const URL = getBaseUrl() + cleanEndpoint;

  const defaultTimeout = Number(process.env.NEXT_PUBLIC_TIME_OUT_DURATION) || 30000;
  const config = {
    withCredentials: true,
    headers: {
      "Content-Type": contentType,
      Accept: "application/json",
    },
    timeout: timeoutMs ?? defaultTimeout,
  };

  return new Promise((resolve, reject) => {
    const finish = (value: object) => {
      callBack(value);
      resolve(value);
    };
    const fail = (value: object) => {
      callBack(value);
      reject(value);
    };

    const handleError = (error: AxiosErrorResp) => {
      if (error.response) {
        if (
          error.response.status === 401 &&
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          clearUserEmail();
          window.location.href = "/login";
        }
        const respData = error.response.data;
        const errorObj = {
          status_code: error.response.status,
          code: error.response.status,
          message:
            respData?.data?.message ||
            respData?.message ||
            error.message ||
            "Request failed",
          data: respData?.data ?? { message: respData?.message ?? error.message },
        };
        fail(errorObj);
      } else {
        fail({
          status_code: 0,
          code: error.code,
          message: error.message || "Network error",
          data: { message: error.message || "Network error" },
        });
      }
    };

    if (method === "post") {
      axios
        .post(URL, data, config)
        .then((response) => finish(response.data))
        .catch(handleError);
    } else if (method === "get") {
      axios
        .get(URL, config)
        .then((response) => finish(response.data))
        .catch(handleError);
    } else if (method === "put") {
      axios
        .put(URL, data, config)
        .then((response) => finish(response.data))
        .catch(handleError);
    } else if (method === "delete") {
      axios
        .delete(URL, config)
        .then((response) => finish(response.data))
        .catch(handleError);
    }
  });
}
