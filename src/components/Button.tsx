import React from "react";

type ButtonProps = {
    children: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "danger" | "ghost";
    className?: string;
    disabled?: boolean;
};

export default function Button({
                                   children,
                                   onClick,
                                   type = "button",
                                   variant = "primary",
                                   className = "",
                                   disabled = false,
                               }: ButtonProps) {
    const baseStyles =
        "w-full px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed";
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
        danger: "bg-red-600 text-white hover:bg-red-700",
        ghost: "bg-transparent text-blue-700 hover:bg-blue-50",
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            aria-disabled={disabled}
            className={`${baseStyles} ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
}
