import {useNavigate} from "react-router-dom";
import {logout} from "../services/api";
import { type User } from "../types/user";

export default function Header() {
    const navigate = useNavigate();
    const user = localStorage.getItem("user");
    const parsedUser: User | null = user ? JSON.parse(user) : null;

    const handleLogout = () => {
        logout();
        navigate("/login"); // opcional, já que o logout() faz redirect, mas mantém controle
    };

    return (
        <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
            <h1 className="font-bold text-lg">AVBank</h1>
            {parsedUser && (
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleLogout}
                        className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-100 transition"
                    >
                        Logout
                    </button>
                </div>
            )}
        </header>
    );
}
