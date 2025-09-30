import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { saveUserSession, logout } from "../services/api";
import Header from "../components/Header";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import type { User } from "../types/user";
import type { Transaction } from "../types/transaction";

export default function Dashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState<User | null>(() => {
        try {
            const cached = localStorage.getItem("user");
            return cached ? (JSON.parse(cached) as User) : null;
        } catch {
            return null;
        }
    });

    const [depositValue, setDepositValue] = useState("");
    const [withdrawValue, setWithdrawValue] = useState("");
    const [transferDest, setTransferDest] = useState("");
    const [transferValue, setTransferValue] = useState("");
    const [history, setHistory] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const parseMoney = (v: string): number => {
        const n = parseFloat(v.replace(",", "."));
        return Number.isNaN(n) ? 0 : n;
    };

    /** Atualiza saldo e salva no localStorage */
    const refreshUser = async () => {
        try {
            const res = await api.get("/auth/me");
            const raw = res?.data?.user ?? res?.data?.account ?? res?.data?.data ?? res?.data;
            const normalized: User = {
                id: String(raw?.id ?? ""),
                login: String(raw?.login ?? ""),
                saldo: Number(raw?.saldo) || 0,
                email: raw?.email ?? undefined,
                cpf: raw?.cpf ?? undefined,
            };
            setUser(normalized);
            saveUserSession(localStorage.getItem("token") ?? "", normalized);
        } catch (e) {
            console.error("Falha ao atualizar usuário", e);
        }
    };

    const fetchHistory = async () => {
        if (!user) return;
        setLoading(true);
        setMessage("");
        try {
            const res = await api.get(`/transactions/history/${user.id}`);
            setHistory(Array.isArray(res?.data) ? res.data : []);
        } catch {
            setMessage("Não foi possível carregar o histórico.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshUser();
    }, []);

    /** Função genérica para transações */
    const handleTransaction = async (
        action: "deposit" | "withdraw" | "transfer",
        payload: any
    ) => {
        if (!user) return;
        setLoading(true);
        setMessage("");
        try {
            await api.post(`/transactions/${action}`, payload);
            await refreshUser();
            await fetchHistory();

            // Limpa inputs após sucesso
            if (action === "deposit") setDepositValue("");
            if (action === "withdraw") setWithdrawValue("");
            if (action === "transfer") {
                setTransferDest("");
                setTransferValue("");
            }

            // Mensagens específicas
            if (action === "deposit") setMessage("Depósito realizado com sucesso.");
            if (action === "withdraw") setMessage("Saque realizado com sucesso.");
            if (action === "transfer") setMessage("Transferência realizada com sucesso.");
        } catch (e: any) {
            const status = e?.response?.status;

            if (action === "withdraw") {
                if (status === 500) setMessage("Saldo insuficiente para saque.");
                else setMessage("Falha ao realizar saque.");
            } else if (action === "transfer") {
                if (status === 404) setMessage("Conta de destino não encontrada.");
                else if (status === 500) setMessage("Saldo insuficiente para transferência.");
                else setMessage("Falha ao realizar transferência.");
            } else if (action === "deposit") {
                setMessage("Falha ao realizar depósito.");
            }
        } finally {
            setLoading(false);
        }
    };

    const deleteAccount = async () => {
        if (!user) return;
        if (!window.confirm("Tem certeza que deseja remover sua conta? Esta ação é irreversível."))
            return;

        setLoading(true);
        setMessage("");
        try {
            await api.delete(`/accounts/${user.id}`);
            logout(); // já limpa storage e redireciona
            navigate("/register");
        } catch {
            setMessage("Não foi possível deletar a conta.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) return <div>Carregando...</div>;

    return (
        <>
            <Header />
            <div className="p-6 max-w-3xl mx-auto flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-bold mb-1">Bem-vindo, {user.login}!</h1>
                    <p className="text-sm text-gray-600">
                        Email: {user.email} | CPF: {user.cpf}
                    </p>
                    <p className="mt-1 font-semibold">
                        Saldo: R$ {Number(user.saldo ?? 0).toFixed(2)}
                    </p>
                </div>

                {message && (
                    <div className="p-3 rounded bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm">
                        {message}
                    </div>
                )}

                <div className="grid md:grid-cols-3 gap-4">
                    {/* Depósito */}
                    <div className="border rounded-lg p-4 flex flex-col gap-3">
                        <h2 className="font-semibold">Depósito</h2>
                        <FormInput
                            label="Valor"
                            type="number"
                            value={depositValue}
                            onChange={(e) => setDepositValue(e.target.value)}
                        />
                        <Button
                            onClick={() =>
                                handleTransaction("deposit", {
                                    accountId: user.id,
                                    valor: parseMoney(depositValue),
                                })
                            }
                            disabled={loading}
                        >
                            Depositar
                        </Button>
                    </div>

                    {/* Saque */}
                    <div className="border rounded-lg p-4 flex flex-col gap-3">
                        <h2 className="font-semibold">Saque</h2>
                        <FormInput
                            label="Valor"
                            type="number"
                            value={withdrawValue}
                            onChange={(e) => setWithdrawValue(e.target.value)}
                        />
                        <Button
                            onClick={() =>
                                handleTransaction("withdraw", {
                                    accountId: user.id,
                                    valor: parseMoney(withdrawValue),
                                })
                            }
                            disabled={loading}
                            variant="secondary"
                        >
                            Sacar
                        </Button>
                    </div>

                    {/* Transferência */}
                    <div className="border rounded-lg p-4 flex flex-col gap-3">
                        <h2 className="font-semibold">Transferência</h2>
                        <FormInput
                            label="ID Destino"
                            value={transferDest}
                            onChange={(e) => setTransferDest(e.target.value)}
                        />
                        <FormInput
                            label="Valor"
                            type="number"
                            value={transferValue}
                            onChange={(e) => setTransferValue(e.target.value)}
                        />
                        <Button
                            onClick={() =>
                                handleTransaction("transfer", {
                                    origemId: user.id,
                                    destinoId: transferDest.trim(),
                                    valor: parseMoney(transferValue),
                                })
                            }
                            disabled={loading}
                        >
                            Transferir
                        </Button>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <Button onClick={fetchHistory} disabled={loading} variant="ghost">
                        Atualizar histórico
                    </Button>
                    <Button onClick={deleteAccount} disabled={loading} variant="danger">
                        Remover minha conta
                    </Button>
                </div>

                {/* Histórico */}
                <div className="border rounded-lg p-4">
                    <h2 className="font-semibold mb-3">Histórico de Transações</h2>
                    {loading && history.length === 0 ? (
                        <p>Carregando...</p>
                    ) : history.length === 0 ? (
                        <p className="text-sm text-gray-600">Nenhuma transação encontrada.</p>
                    ) : (
                        <ul className="flex flex-col gap-2">
                            {history.map((t) => (
                                <li key={t.id} className="text-sm border-b pb-2">
                                    <span className="font-medium">{t.tipo}</span> - R${" "}
                                    {Number(t.valor).toFixed(2)}
                                    {t.accountOrigemId ? ` | Origem: ${t.accountOrigemId}` : ""}
                                    {t.accountDestinoId ? ` | Destino: ${t.accountDestinoId}` : ""}
                                    {t.createdAt ? ` | ${new Date(t.createdAt).toLocaleString()}` : ""}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    );
}
