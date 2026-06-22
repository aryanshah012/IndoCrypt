"use client";

interface ButtonProps {
    children: React.ReactNode;
    onClick: () => void;
    variant?: "primary" | "secondary" | "tab";
    active?: boolean;
}

export const PrimaryButton = ({ children, onClick }: ButtonProps) => (
    <button
        onClick={onClick}
        className="text-white bg-gray-800 hover:bg-gray-900 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
    >
        {children}
    </button>
);

export const SecondaryButton = ({ children, onClick, prefix }: ButtonProps & { prefix?: React.ReactNode }) => (
    <button
        onClick={onClick}
        className="text-white bg-blue-500 hover:bg-blue-600 font-medium rounded-lg text-sm px-6 py-3 me-2 mb-2 flex"
    >
        {prefix}
        {children}
    </button>
);

export const TabButton = ({ active, children, onClick }: ButtonProps) => (
    <button
        onClick={onClick}
        className={`w-full text-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 ${
            active ? "bg-blue-500 hover:bg-blue-600" : "bg-blue-300 hover:bg-blue-400"
        }`}
    >
        {children}
    </button>
);