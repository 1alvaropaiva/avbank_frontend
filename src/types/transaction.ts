export type Transaction = {
    id: string;
    accountOrigemId?: string | null;
    accountDestinoId?: string | null;
    valor: number;
    tipo: "DEPOSITO" | "SAQUE" | "TRANSFERENCIA" | string;
    createdAt?: string;
};