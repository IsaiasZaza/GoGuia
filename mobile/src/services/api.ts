import { responderFormulario, responderMock } from "./mock";

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

class ApiService {
  async get<T>(endpoint: string, _options: FetchOptions = {}): Promise<T> {
    return responderMock("GET", endpoint) as T;
  }

  async post<T>(endpoint: string, data?: unknown, _options: FetchOptions = {}): Promise<T> {
    return responderMock("POST", endpoint, data) as T;
  }

  async postForm<T>(endpoint: string, formData: FormData, _options: FetchOptions = {}): Promise<T> {
    return responderFormulario(endpoint, formData) as T;
  }

  async put<T>(endpoint: string, data?: unknown, _options: FetchOptions = {}): Promise<T> {
    return responderMock("PUT", endpoint, data) as T;
  }

  async patch<T>(endpoint: string, data?: unknown, _options: FetchOptions = {}): Promise<T> {
    return responderMock("PATCH", endpoint, data) as T;
  }

  async delete<T>(endpoint: string, _options: FetchOptions = {}): Promise<T> {
    return responderMock("DELETE", endpoint) as T;
  }
}

const api = new ApiService();
export default api;
