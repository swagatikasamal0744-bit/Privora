
import { motion } from "framer-motion";
import {
    ShieldCheck,
    ArrowRight,
    LockKeyhole,
    ScanSearch,
    FileCheck2,
    Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function Landing() {
    const navigate = useNavigate();

    const features = [
        {
            icon: ScanSearch,
            title: "Smart Detection",
            description:
                "Identify sensitive information such as emails and phone numbers in your documents.",
        },
        {
            icon: LockKeyhole,
            title: "Privacy First",
            description:
                "Designed around secure document processing and user-controlled privacy.",
        },
        {
            icon: FileCheck2,
            title: "Selective Redaction",
            description:
                "Choose exactly what to redact and review the result before exporting.",
        },
    ];

    return (
        <main className="min-h-screen overflow-hidden bg-[#090909] text-[#F5F5F5]">
            {/* Background glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-48 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#D4AF37]/10 blur-[150px]" />
                <div className="absolute right-[-150px] top-[40%] h-[350px] w-[350px] rounded-full bg-[#D4AF37]/5 blur-[120px]" />
            </div>

            {/* Navbar */}
            <nav className="relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-16">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10">
                        <ShieldCheck className="h-6 w-6 text-[#D4AF37]" />
                    </div>
                    <span className="text-xl font-bold tracking-[0.2em]">
                        PRIV<span className="text-[#D4AF37]">ORA</span>
                    </span>
                </div>

                <button
                    onClick={() => navigate("/dashboard")}
                    className="group flex items-center gap-2 rounded-full border border-[#D4AF37]/60 px-5 py-2.5 text-sm font-semibold text-[#F2D58A] transition hover:bg-[#D4AF37] hover:text-black"
                >
                    Get Started
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
            </nav>

            {/* Hero */}
            <section className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 pb-20 pt-24 text-center md:pt-32">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="mb-8 flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/5 px-4 py-2 text-xs font-medium tracking-wider text-[#F2D58A]"
                >
                    <Sparkles className="h-4 w-4" />
                    INTELLIGENT DOCUMENT PRIVACY
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="max-w-5xl text-5xl font-bold leading-tight tracking-tight sm:text-6xl md:text-7xl"
                >
                    Your Documents.
                    <br />
                    Your Privacy.
                    <br />
                    <span className="bg-gradient-to-r from-[#F2D58A] via-[#D4AF37] to-[#A77B16] bg-clip-text text-transparent">
                        Your Control.
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                    className="mt-8 max-w-2xl text-base leading-8 text-neutral-400 md:text-lg"
                >
                    Protect sensitive information with intelligent document scanning
                    and selective redaction. Discover what needs protection and decide
                    what stays private.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
                >
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="group flex items-center gap-3 rounded-full bg-gradient-to-r from-[#F2D58A] to-[#D4AF37] px-8 py-4 font-bold text-black shadow-[0_0_35px_rgba(212,175,55,0.2)] transition hover:scale-105 hover:shadow-[0_0_45px_rgba(212,175,55,0.35)]"
                    >
                        Start Protecting Documents
                        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </button>

                    <span className="text-xs text-neutral-500">
                        Simple. Smart. Privacy-focused.
                    </span>
                </motion.div>

                {/* Decorative privacy preview */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="mt-20 w-full max-w-3xl rounded-2xl border border-[#D4AF37]/20 bg-[#151515]/90 p-5 text-left shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
                >
                    <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/10">
                                <FileCheck2 className="h-5 w-5 text-[#D4AF37]" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">Document Preview</p>
                                <p className="text-xs text-neutral-500">Privacy review</p>
                            </div>
                        </div>
                        <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs text-[#F2D58A]">
                            Preview
                        </span>
                    </div>

                    <div className="space-y-4 text-sm leading-8 text-neutral-400">
                        <p>
                            Name: <span className="text-neutral-200">Alex Morgan</span>
                        </p>
                        <p>
                            Email:{" "}
                            <span className="rounded bg-[#D4AF37]/20 px-2 py-1 text-[#F2D58A]">
                                alex@example.com
                            </span>
                        </p>
                        <p>
                            Phone:{" "}
                            <span className="rounded bg-emerald-500/15 px-2 py-1 text-emerald-400">
                                9876543210
                            </span>
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                            <span className="rounded-lg bg-[#D4AF37]/10 px-3 py-2 text-xs text-[#F2D58A]">
                                Email detected
                            </span>
                            <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                                Phone detected
                            </span>
                            <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-neutral-400">
                                Review before redaction
                            </span>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features */}
            <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
                <div className="mb-12 text-center">
                    <p className="text-xs font-semibold tracking-[0.3em] text-[#D4AF37]">
                        BUILT FOR PRIVACY
                    </p>
                    <h2 className="mt-4 text-3xl font-bold md:text-4xl">
                        Protection with purpose.
                    </h2>
                    <p className="mt-4 text-sm text-neutral-500">
                        Take control of the sensitive information inside your documents.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.15 }}
                                className="rounded-2xl border border-white/10 bg-[#141414] p-7 transition hover:-translate-y-1 hover:border-[#D4AF37]/40"
                            >
                                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/10">
                                    <Icon className="h-6 w-6 text-[#D4AF37]" />
                                </div>

                                <h3 className="text-lg font-semibold">{feature.title}</h3>
                                <p className="mt-3 text-sm leading-7 text-neutral-400">
                                    {feature.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/10 px-6 py-7 text-center">
                <p className="text-xs tracking-wider text-neutral-500">
                    © 2026 PRIVORA. YOUR PRIVACY, YOUR CONTROL.
                </p>
            </footer>
        </main>
    );
}

export default Landing;
