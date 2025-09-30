import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import api, { setAuthToken, saveUserSession } from "../services/api";
import { AxiosError } from "axios";

export default function Login() {
    const navigate = useNavigate();

    const [login, setLogin] = useState("");
    const [senha, setSenha] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!login || !senha) {
            setError("Preencha todos os campos.");
            return;
        }

        try {
            const res = await api.post("/auth/login", { login, senha });
            const token = res.data.token;
            let user = res.data.user;

            if (token) {
                // importante: configura header imediatamente para chamadas subsequentes
                setAuthToken(token);

                try {
                    const me = await api.get("/auth/me");
                    user = me.data.user ?? me.data.account ?? me.data.data ?? me.data;
                } catch (err) {
                    console.error("Erro ao buscar perfil: ", err);
                    // opcional: você pode decidir não abortar o fluxo aqui; fallback para user do login
                }

                // salva sessão (setAuthToken já foi chamado, mas saveUserSession também garante consistência)
                saveUserSession(token, user);
                navigate("/dashboard");
            }
        } catch (err: unknown) {
            if (err instanceof AxiosError && err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Login ou senha inválidos.");
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
                <h1 className="text-2xl font-bold text-center mb-6">Entrar na sua conta</h1>

                {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <FormInput
                        label="Login"
                        value={login}
                        onChange={(e) => setLogin(e.target.value)}
                        placeholder="Digite seu login"
                    />
                    <FormInput
                        label="Senha"
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        placeholder="Digite sua senha"
                    />

                    <Button type="submit" variant="primary">Entrar</Button>

                    <p className="text-sm text-center text-gray-600 mt-2">
                        Não tem conta?{" "}
                        <span
                            className="text-blue-600 font-semibold cursor-pointer hover:underline"
                            onClick={() => navigate("/register")}
                        >
              Cadastre-se
            </span>
                    </p>
                    <p className="text-sm text-center text-gray-600 mt-2">
            <span
                className="text-blue-600 font-semibold cursor-pointer hover:underline"
                onClick={() => navigate("/")}
            >
              Home
            </span>
                    </p>
                </form>
            </div>
        </div>
    );
}