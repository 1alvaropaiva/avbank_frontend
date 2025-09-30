import axios, {type AxiosInstance, AxiosError, type InternalAxiosRequestConfig} from "axios";

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
const baseURL: string = import.meta.env.VITE_API_URL;

const api: AxiosInstance = axios.create({
  baseURL,
    timeout: 10000,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    }
});

// função pra leitura segura do token (SSR-safe)
const getStoredToken = (): string | null =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

//set/clear authorization (global). evita ler localStorage nos requests.
export const setAuthToken = (token?: string | null) => {
    if (token) {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        if (typeof window !== "undefined") localStorage.setItem("token", token);
    } else {
        delete api.defaults.headers.common["Authorization"];
        if (typeof window !== "undefined") localStorage.removeItem("token");
    }
};

// parsear saldo -> saveUserSession (funcao q salva sessao do usuario no localStorage)
const parseSaldo = (value: unknown): number => {
    if (typeof value === "number" && !Number.isNaN(value)) return value;
    if (typeof value === "string") {
        const num = parseFloat(value.replace(",", "."));
        return Number.isNaN(num) ? 0 : num;
    }
    return 0;
};
export const saveUserSession = (token: string, rawUser: any) => {
    setAuthToken(token);

    const fullUser = {
        id: String(rawUser?.id ?? ""),
        login: String(rawUser?.login ?? ""),
        saldo: parseSaldo(rawUser?.saldo),
        email: rawUser?.email ?? undefined,
        cpf: rawUser?.cpf ?? undefined,
    };

    if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(fullUser));
    }
};
// logout
export const logout = () => {
    // remove header e token
    setAuthToken(null);
    if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        window.location.replace("/login");
    }
};

// handler configurável para quando ocorrer logout (401)
type LogoutHandler = () => void;
let logoutHandler: LogoutHandler | null = null;
export const registerLogoutHandler = (fn: LogoutHandler) => {
    logoutHandler = fn;
}

//interceptor que adiciona token (caso exista)
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = getStoredToken();
        if (token) {
            if (!config.headers) config.headers = {} as never;
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

let alreadyHandlingUnauthorized = false;

// response interceptor: trata 401
api.interceptors.response.use(
    (resp) => resp,
    async (error: AxiosError) => {
        const status = error?.response?.status;
        if (status === 401 && !alreadyHandlingUnauthorized) {
            alreadyHandlingUnauthorized = true;
            // limpa storage e header
            setAuthToken(null);
            if (logoutHandler) {
                try {
                    logoutHandler();
                } catch {
                    if (typeof window !== "undefined") window.location.replace("/login");
                }
            } else {
                if (typeof window !== "undefined") window.location.replace("/login");
            }
        }
        return Promise.reject(error);
    }
);

export default api;

