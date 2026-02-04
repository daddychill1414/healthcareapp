import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Medical Translator - Real-Time Doctor-Patient Communication",
    description: "AI-powered real-time translation for medical consultations with conversation logging and intelligent summaries",
    keywords: "medical translation, doctor patient communication, AI translation, healthcare",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                {children}
            </body>
        </html>
    );
}
