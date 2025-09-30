import {useState} from "react";
import {useNavigate} from "react-router-dom";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import api, {setAuthToken} from "../services/api";
import {AxiosError} from "axios";
import {saveUserSession} from "../services/api";

export default function Register() {
    const navigate = useNavigate();

    const [login, setLogin] = useState("");
    const [cpf, setCpf] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [saldo, setSaldo] = useState("");
    const [error, setError] = useState("");

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!login || !cpf || !email || !senha || !saldo) {
            setError("Preencha todos os campos.");
            return;
        }

        try {
            const res = await api.post("/auth/register", {
                login,
                cpf,
                email,
                senha,
                saldo: parseFloat(saldo),
            });

            let token = res.data.token as string | undefined;
            let user = res.data.user as never | undefined;

            if (!token) {
                const loginRes = await api.post("/auth/login", {login, senha});
                token = loginRes.data.token;
                user = loginRes.data.user;
            }

            if (token) {
                setAuthToken(token);
                try {
                    const me = await api.get("/auth/me");
                    user = me.data.user ?? me.data.account ?? me.data.data ?? me.data;
                } catch (err) {
                    console.error("Erro ao buscar perfil:", err);
                }

                saveUserSession(token, user);
                navigate("/dashboard");
            } else {
                setError("Não foi possível autenticar após o cadastro.");
            }
        } catch (err: unknown) {
            if (err instanceof AxiosError && err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Erro ao criar conta.");
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
                <h1 className="text-2xl font-bold text-center mb-6">Criar nova conta</h1>

                {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

                <form onSubmit={handleRegister} className="flex flex-col gap-4">
                    <FormInput label="Login" value={login} onChange={(e) => setLogin(e.target.value)}/>
                    <FormInput label="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)}/>
                    <FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}/>
                    <FormInput label="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)}/>
                    <FormInput label="Saldo inicial" type="number" value={saldo}
                               onChange={(e) => setSaldo(e.target.value)}/>

                    <Button type="submit" variant="primary">Criar Conta</Button>

                    <p className="text-sm text-center text-gray-600 mt-2">
                        Já tem conta?{" "}
                        <span
                            className="text-blue-600 font-semibold cursor-pointer hover:underline"
                            onClick={() => navigate("/login")}
                        >
              Entrar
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