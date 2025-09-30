import {type ReactNode} from "react";
import {Navigate} from "react-router-dom";
import {type User} from "../types/user";
import {logout} from "../services/api";

type PrivateRouteProps = {
    children: ReactNode;
};

export default function PrivateRoute({children}: PrivateRouteProps) {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    const user: User | null = storedUser ? JSON.parse(storedUser) : null;

    if (!token || !user) {
        logout();
        return <Navigate to="/login" replace/>;
    }

    return <>{children}</>;
}
