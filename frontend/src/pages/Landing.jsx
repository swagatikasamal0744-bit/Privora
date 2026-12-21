import { motion } from "framer-motion";
import {
    ShieldCheck,
    ArrowRight,
    LockKeyhole,
    ScanSearch,
    FileCheck2,
    Sparkles,
    Eye,
    Fingerprint,
    FileText,
    Upload,
    SlidersHorizontal,
    Download,
    Shield,
    ScanLine,
    CircleCheck,
    ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const fadeUp = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0 },
};

function Landing() {
    const navigate = useNavigate();

    const features = [
        {
            icon: ScanSearch,
            number: "01",
            title: "Intelligent Detection",
            description:
                "Discover potentially sensitive information in your documents, from personal details to financial and identity information.",
        },
        {
            icon: LockKeyhole,
            number: "02",
            title: "Privacy by Design",
            description:
                "Keep control over what you share. Review detected information before deciding what should be protected.",
        },
        {
            icon: SlidersHorizontal,
            number: "03",
            title: "Selective Redaction",
            description:
                "Choose individual findings or categories to redact instead of hiding information you still need.",
        },
        {
            icon: FileCheck2,
            number: "04",
            title: "Review Before Export",
            description:
                "Preview your changes and check the redacted document before exporting your final result.",
        },
    ];

    const steps = [
        {
            icon: Upload,
            number: "01",
            title: "Upload your document",
            description:
                "Choose a document and let Privora prepare it for a privacy review.",
        },
        {
            icon: ScanLine,
            number: "02",
            title: "Scan and review",
            description:
                "Identify potentially sensitive information and review each finding.",
        },
        {
            icon: Download,
            number: "03",
            title: "Redact and export",
            description:
                "Select what to hide, preview the changes and export your result.",
        },
    ];

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#080808] text-[#F5F5F5] selection:bg-[#D4AF37]/30">

            {/* LANDING BACKGROUND */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: "url('/images/landing.png')",
                        backgroundSize: "cover",
                        backgroundPosition: "center center",
                        backgroundRepeat: "no-repeat",
                    }}
                />
                <div className="absolute inset-0 bg-black/15" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#080808]/45" />
            </div>

            {/* NAVBAR */}
            <nav className="relative z-30 border-b border-white/10 bg-black/35 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

                    <button
                        onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-black/50">
                            <ShieldCheck className="h-6 w-6 text-[#E8C65A]" />
                        </div>

                        <span className="text-xl font-black tracking-[0.19em]">
                            PRIV<span className="text-[#D4AF37]">ORA</span>
                        </span>
                    </button>

                    <div className="hidden items-center gap-9 md:flex">
                        <a href="#features" className="text-sm text-neutral-200 transition hover:text-[#E8C65A]">
                            Features
                        </a>
                        <a href="#how-it-works" className="text-sm text-neutral-200 transition hover:text-[#E8C65A]">
                            How it works
                        </a>
                        <a href="#about" className="text-sm text-neutral-200 transition hover:text-[#E8C65A]">
                            About
                        </a>
                    </div>

                    {/* LOGIN AND SIGNUP */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate("/login")}
                            className="rounded-full border border-white/20 bg-black/50 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#D4AF37] hover:text-[#F2D58A]"
                        >
                            Login
                        </button>

                        <button
                            onClick={() => navigate("/signup")}
                            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F2D58A] to-[#D4AF37] px-5 py-2.5 text-sm font-bold text-black transition hover:-translate-y-0.5"
                        >
                            Sign Up
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-36 lg:pt-28">

                <div>
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.7 }}
                        className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-black/55 px-4 py-2 backdrop-blur-md"
                    >
                        <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                        <span className="text-[10px] font-bold tracking-[0.22em] text-[#FFE39A] sm:text-xs">
                            INTELLIGENT DOCUMENT PRIVACY
                        </span>
                    </motion.div>

                    <motion.h1
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-[72px]"
                    >
                        Share documents.
                        <br />
                        <span className="bg-gradient-to-r from-[#FFF0B3] via-[#D4AF37] to-[#A77B16] bg-clip-text text-transparent">
                            Not your secrets.
                        </span>
                    </motion.h1>

                    <motion.p
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.8, delay: 0.25 }}
                        className="mt-8 max-w-xl text-base leading-8 text-neutral-200 sm:text-lg"
                    >
                        Your documents can contain more than meets the eye.
                        Privora helps identify sensitive information, gives you
                        control over what gets redacted, and lets you review
                        the result before sharing.
                    </motion.p>

                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
                    >
                        <button
                            onClick={() => navigate("/signup")}
                            className="group flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#F2D58A] via-[#D4AF37] to-[#B8860B] px-8 py-4 font-bold text-black shadow-[0_0_35px_rgba(212,175,55,0.3)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_45px_rgba(212,175,55,0.5)]"
                        >
                            Protect Your Documents
                            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </button>

                        <a
                            href="#how-it-works"
                            className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-black/40 px-7 py-4 text-sm font-semibold text-white transition hover:border-[#D4AF37]/60 hover:text-[#F2D58A]"
                        >
                            Discover how it works
                            <ChevronRight className="h-4 w-4" />
                        </a>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                        className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-white/20 pt-7"
                    >
                        <div className="flex items-center gap-2 text-xs text-neutral-200">
                            <CircleCheck className="h-4 w-4 text-[#D4AF37]" />
                            Review your findings
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-200">
                            <CircleCheck className="h-4 w-4 text-[#D4AF37]" />
                            Choose what to redact
                        </div>
                    </motion.div>
                </div>

                {/* DOCUMENT PREVIEW */}
                <motion.div
                    initial={{ opacity: 0, x: 35, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 1, delay: 0.25 }}
                    className="relative mx-auto w-full max-w-[530px]"
                >
                    <div className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF37]/20" />

                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-[410px] w-[410px] -translate-x-1/2 -translate-y-1/2"
                    >
                        <div className="absolute left-[42px] top-[48px] h-3 w-3 rounded-full bg-[#E8C65A] shadow-[0_0_18px_#D4AF37]" />
                        <div className="absolute bottom-[45px] right-[38px] h-2 w-2 rounded-full bg-[#D4AF37] shadow-[0_0_15px_#D4AF37]" />
                    </motion.div>

                    <div className="relative overflow-hidden rounded-[28px] border border-[#D4AF37]/40 bg-[#111111]/95 p-5 shadow-[0_25px_100px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-7">

                        <div className="relative mb-7 flex items-center justify-between border-b border-white/10 pb-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10">
                                    <FileText className="h-5 w-5 text-[#D4AF37]" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">
                                        Document Analysis
                                    </p>
                                    <p className="mt-1 text-xs text-neutral-400">
                                        Privacy review preview
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-400">
                                SCANNED
                            </span>
                        </div>

                        <div className="relative rounded-2xl border border-white/10 bg-[#181818] p-5 sm:p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37]">
                                        DOCUMENT PREVIEW
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-neutral-200">
                                        Personal Information
                                    </p>
                                </div>
                                <FileCheck2 className="h-6 w-6 text-[#D4AF37]" />
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Full name
                                    </p>
                                    <div className="h-3 w-[65%] rounded-full bg-neutral-500/60" />
                                </div>

                                <div>
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Email address
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <div className="h-3 w-[55%] rounded-full bg-[#D4AF37]/70" />
                                        <span className="rounded-md border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-2 py-1 text-[9px] text-[#FFE39A]">
                                            DETECTED
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Contact number
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <div className="h-3 w-[45%] rounded-full bg-[#D4AF37]/70" />
                                        <span className="rounded-md border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-2 py-1 text-[9px] text-[#FFE39A]">
                                            DETECTED
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                                        Additional details
                                    </p>
                                    <div className="space-y-2">
                                        <div className="h-2.5 w-full rounded-full bg-neutral-600/70" />
                                        <div className="h-2.5 w-[82%] rounded-full bg-neutral-600/70" />
                                        <div className="h-2.5 w-[92%] rounded-full bg-neutral-600/70" />
                                    </div>
                                </div>
                            </div>

                            <motion.div
                                animate={{ y: [0, 220, 0] }}
                                transition={{
                                    duration: 5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E8C65A] to-transparent shadow-[0_0_15px_#D4AF37]"
                            />
                        </div>

                        <div className="relative mt-5 grid grid-cols-2 gap-3">
                            <div className="rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 p-4">
                                <div className="flex items-center gap-2">
                                    <ScanSearch className="h-4 w-4 text-[#D4AF37]" />
                                    <span className="text-[10px] font-semibold text-neutral-300">
                                        DETECTION
                                    </span>
                                </div>
                                <p className="mt-3 text-lg font-bold text-[#F2D58A]">
                                    Smart Scan
                                </p>
                                <p className="mt-1 text-[10px] text-neutral-400">
                                    Potentially sensitive details
                                </p>
                            </div>

                            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                                    <span className="text-[10px] font-semibold text-neutral-300">
                                        YOUR CONTROL
                                    </span>
                                </div>
                                <p className="mt-3 text-lg font-bold text-emerald-400">
                                    Selective
                                </p>
                                <p className="mt-1 text-[10px] text-neutral-400">
                                    Review before redaction
                                </p>
                            </div>
                        </div>
                    </div>

                    <motion.div
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-3 top-20 hidden items-center gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#171717] px-4 py-3 shadow-2xl sm:flex lg:-right-12"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D4AF37]/15">
                            <Fingerprint className="h-5 w-5 text-[#D4AF37]" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-white">
                                Privacy matters
                            </p>
                            <p className="mt-1 text-[10px] text-neutral-400">
                                Stay in control
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -bottom-6 -left-3 hidden items-center gap-2 rounded-xl border border-white/20 bg-[#171717] px-4 py-3 shadow-2xl sm:flex lg:-left-10"
                    >
                        <Eye className="h-4 w-4 text-[#D4AF37]" />
                        <span className="text-xs font-medium text-neutral-200">
                            Review every finding
                        </span>
                    </motion.div>
                </motion.div>
            </section>

            {/* DIVIDER */}
            <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
                <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
            </div>

            {/* ABOUT */}
            <section
                id="about"
                className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10"
            >
                <div className="grid items-center gap-12 md:grid-cols-2">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        transition={{ duration: 0.7 }}
                    >
                        <p className="text-xs font-bold tracking-[0.3em] text-[#D4AF37]">
                            WHY PRIVORA
                        </p>
                        <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
                            Because privacy should never be an
                            <span className="text-[#D4AF37]"> afterthought.</span>
                        </h2>
                    </motion.div>

                    <motion.p
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        transition={{ duration: 0.7, delay: 0.15 }}
                        className="text-base leading-8 text-neutral-200"
                    >
                        Documents often contain personal and confidential details
                        that are easy to overlook. Privora brings those details
                        into focus, helping you make informed redaction decisions
                        before sharing your documents with others.
                    </motion.p>
                </div>

                <div className="mt-14 grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            icon: Eye,
                            title: "Visibility",
                            description: "See potentially sensitive information clearly.",
                        },
                        {
                            icon: SlidersHorizontal,
                            title: "Choice",
                            description: "Decide which findings should be redacted.",
                        },
                        {
                            icon: Shield,
                            title: "Confidence",
                            description: "Review your changes before exporting.",
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.12 }}
                                className="group rounded-2xl border border-white/15 bg-[#101010]/90 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/50"
                            >
                                <Icon className="h-6 w-6 text-[#D4AF37]" />
                                <h3 className="mt-5 text-base font-semibold">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-7 text-neutral-300">
                                    {item.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* FEATURES */}
            <section
                id="features"
                className="relative z-10 border-y border-white/10 bg-[#0D0D0D]/95 py-24"
            >
                <div className="mx-auto max-w-7xl px-6 lg:px-10">
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        transition={{ duration: 0.6 }}
                        className="mx-auto mb-16 max-w-2xl text-center"
                    >
                        <p className="text-xs font-bold tracking-[0.3em] text-[#D4AF37]">
                            POWERFUL FEATURES
                        </p>
                        <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
                            Privacy, made practical.
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-neutral-300 sm:text-base">
                            Everything you need to identify, review and redact
                            potentially sensitive information.
                        </p>
                    </motion.div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.number}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.55, delay: index * 0.1 }}
                                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#141414] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/50 sm:p-9"
                                >
                                    <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#D4AF37]/[0.05] blur-3xl transition group-hover:bg-[#D4AF37]/15" />

                                    <div className="relative flex items-start justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10">
                                            <Icon className="h-6 w-6 text-[#D4AF37]" />
                                        </div>
                                        <span className="text-xs font-bold tracking-widest text-[#D4AF37]/60">
                                            {feature.number}
                                        </span>
                                    </div>

                                    <h3 className="relative mt-7 text-xl font-semibold">
                                        {feature.title}
                                    </h3>
                                    <p className="relative mt-3 max-w-md text-sm leading-7 text-neutral-300">
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section
                id="how-it-works"
                className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10"
            >
                <div className="mb-16 text-center">
                    <p className="text-xs font-bold tracking-[0.3em] text-[#D4AF37]">
                        SIMPLE WORKFLOW
                    </p>
                    <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
                        Three steps. More control.
                    </h2>
                    <p className="mt-4 text-sm text-neutral-300">
                        A straightforward way to prepare documents for sharing.
                    </p>
                </div>

                <div className="relative grid gap-10 md:grid-cols-3 md:gap-6">
                    <div className="absolute left-[17%] right-[17%] top-8 hidden h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent md:block" />

                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.15 }}
                                className="relative flex flex-col items-center text-center"
                            >
                                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#17140B] shadow-[0_0_30px_rgba(212,175,55,0.15)]">
                                    <Icon className="h-7 w-7 text-[#D4AF37]" />
                                </div>

                                <span className="mt-6 text-[10px] font-bold tracking-[0.25em] text-[#D4AF37]">
                                    STEP {step.number}
                                </span>
                                <h3 className="mt-3 text-lg font-semibold">
                                    {step.title}
                                </h3>
                                <p className="mt-3 max-w-xs text-sm leading-7 text-neutral-300">
                                    {step.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="relative z-10 px-6 pb-24">
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-[#D4AF37]/40 bg-gradient-to-br from-[#1C180B]/95 via-[#12110D]/95 to-[#111111]/95 px-7 py-16 text-center sm:px-12 sm:py-20"
                >
                    <div className="pointer-events-none absolute -left-20 -top-32 h-72 w-72 rounded-full bg-[#D4AF37]/15 blur-[100px]" />
                    <div className="pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full bg-[#D4AF37]/15 blur-[100px]" />

                    <div className="relative">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/15">
                            <ShieldCheck className="h-7 w-7 text-[#D4AF37]" />
                        </div>

                        <p className="mt-7 text-xs font-bold tracking-[0.3em] text-[#D4AF37]">
                            TAKE CONTROL OF YOUR PRIVACY
                        </p>

                        <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
                            Your information deserves
                            <span className="text-[#D4AF37]"> protection.</span>
                        </h2>

                        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-neutral-300 sm:text-base">
                            Start reviewing your documents and make more informed
                            decisions about the information you share.
                        </p>

                        <button
                            onClick={() => navigate("/signup")}
                            className="group mt-9 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#F2D58A] to-[#D4AF37] px-8 py-4 font-bold text-black shadow-[0_0_35px_rgba(212,175,55,0.2)] transition hover:-translate-y-1 hover:shadow-[0_0_45px_rgba(212,175,55,0.4)]"
                        >
                            Get Started with Privora
                            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* FOOTER */}
            <footer className="relative z-10 border-t border-white/10 bg-[#080808]/95">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row lg:px-10">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-5 w-5 text-[#D4AF37]" />
                        <span className="text-sm font-bold tracking-[0.18em]">
                            PRIV<span className="text-[#D4AF37]">ORA</span>
                        </span>
                    </div>

                    <p className="text-center text-[10px] tracking-[0.15em] text-neutral-500 sm:text-right">
                        © 2026 PRIVORA. YOUR PRIVACY, YOUR CONTROL.
                    </p>
                </div>
            </footer>
        </main>
    );
}

export default Landing;