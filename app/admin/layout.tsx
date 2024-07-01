import { Inter } from "next/font/google";

export const metadata = {
    title: "Admin | PLay Game",
    description: "Game Khelba tournament app for PLay Game.",
};

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return(
        <>{children}</>
    );
}