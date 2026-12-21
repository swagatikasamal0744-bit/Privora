import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    FileSearch,
    FolderLock,
    ArrowUpRight,
    FileText,
    ScanSearch,
    LockKeyhole,
    Activity,
    Plus,
    ChevronRight,
    Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { getAnalytics } from "../utils/privoraStats";
import {
    getVaultUserId,
    getVaultFiles,
} from "../utils/vaultStorage";

const particles = [
    { top: "8%", left: "8%", delay: "0s" },
    { top: "19%", left: "28%", delay: "1s" },
    { top: "33%", left: "12%", delay: "2s" },
    { top: "46%", left: "38%", delay: "1.5s" },
    { top: "61%", left: "7%", delay: "0.5s" },
    { top: "76%", left: "30%", delay: "2.5s" },
    { top: "88%", left: "15%", delay: "1.8s" },
    { top: "13%", left: "88%", delay: "0.8s" },
    { top: "42%", left: "92%", delay: "1.2s" },
];

function formatTime(date) {
    if (!date) return "";
    return new Date(date).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function Dashboard() {
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState({
        scans: [],
        activities: [],
    });

    const [vaultDocuments, setVaultDocuments] = useState([]);

    useEffect(() => {
        let isMounted = true;

        const refreshDashboard = async () => {
            // Refresh analytics
            const analyticsData = getAnalytics();

            if (isMounted) {
                setAnalytics({
                    scans: analyticsData?.scans || [],
                    activities: analyticsData?.activities || [],
                });
            }

            // Fetch Vault documents from IndexedDB
            try {
                const userId = getVaultUserId();

                if (!userId) {
                    if (isMounted) {
                        setVaultDocuments([]);
                    }
                    return;
                }

                const documents = await getVaultFiles(userId);

                if (isMounted) {
                    setVaultDocuments(
                        Array.isArray(documents) ? documents : []
                    );
                }
            } catch (error) {
                console.error(
                    "Failed to fetch Vault documents:",
                    error
                );

                if (isMounted) {
                    setVaultDocuments([]);
                }
            }
        };

        refreshDashboard();

        window.addEventListener(
            "privora-analytics-updated",
            refreshDashboard
        );

        window.addEventListener(
            "privora-vault-updated",
            refreshDashboard
        );

        window.addEventListener("storage", refreshDashboard);

        return () => {
            isMounted = false;

            window.removeEventListener(
                "privora-analytics-updated",
                refreshDashboard
            );

            window.removeEventListener(
                "privora-vault-updated",
                refreshDashboard
            );

            window.removeEventListener(
                "storage",
                refreshDashboard
            );
        };
    }, []);

    const documentsScanned = analytics.scans.length;

    const itemsDetected = analytics.scans.reduce(
        (total, scan) =>
            total + (Number(scan.detectionCount) || 0),
        0
    );

    const documentsProtected = analytics.scans.filter(
        (scan) => scan.protected
    ).length;

    const secureDocuments = vaultDocuments.length;

    const stats = [
        {
            label: "Documents Scanned",
            value: documentsScanned,
            description: "Successfully analysed documents",
            icon: FileSearch,
        },
        {
            label: "Items Detected",
            value: itemsDetected,
            description: "Sensitive items identified",
            icon: ScanSearch,
        },
        {
            label: "Documents Protected",
            value: documentsProtected,
            description: "Documents with redactions applied",
            icon: ShieldCheck,
        },
        {
            label: "Secure Documents",
            value: secureDocuments,
            description: "Documents added to your vault",
            icon: LockKeyhole,
        },
    ];

    const recentActivities = [
        ...new Map(
            (analytics.activities || []).map((activity) => [
                activity.id,
                activity,
            ])
        ).values(),
    ]
        .sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#080808] text-[#F5F5F5]">
            <style>{`
                @keyframes starFloat {
                    0%, 100% { opacity: .2; transform: scale(.7); }
                    50% { opacity: 1; transform: scale(1.5); }
                }
                @keyframes leftShootingStar {
                    0% { transform: translate(-50px, -30px) rotate(25deg); opacity: 0; }
                    10% { opacity: 1; }
                    70% { opacity: .9; }
                    100% { transform: translate(260px, 125px) rotate(25deg); opacity: 0; }
                }
                @keyframes rightShootingStar {
                    0% { transform: translate(80px, -50px) rotate(135deg); opacity: 0; }
                    10% { opacity: 1; }
                    65% { opacity: .95; }
                    100% { transform: translate(-280px, 190px) rotate(135deg); opacity: 0; }
                }
                @keyframes orbitRotate {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes reverseOrbit {
                    from { transform: rotate(360deg); }
                    to { transform: rotate(0deg); }
                }
                @keyframes goldPulse {
                    0%, 100% { opacity: .45; filter: brightness(.9); }
                    50% { opacity: 1; filter: brightness(1.4); }
                }
                @keyframes lineGlow {
                    0%, 100% { opacity: .12; }
                    50% { opacity: .5; }
                }
                .gold-star { animation: starFloat 3s ease-in-out infinite; }
                .left-shooting-star, .right-shooting-star {
                    position: absolute;
                    height: 2px;
                    border-radius: 999px;
                    pointer-events: none;
                    transform-origin: center;
                    background: linear-gradient(90deg, transparent 0%, rgba(255,122,0,.25) 25%, #FFB000 65%, #FFF0B3 88%, #FFFFFF 100%);
                    box-shadow: 0 0 5px #FFF0B3, 0 0 12px #FFB000, 0 0 24px rgba(255,122,0,.8);
                }
                .left-shooting-star { width: 135px; animation: leftShootingStar 7s ease-out infinite; }
                .right-shooting-star { width: 155px; animation: rightShootingStar 6s ease-out infinite; }
                .left-shooting-star::after, .right-shooting-star::after {
                    content: "";
                    position: absolute;
                    right: 0;
                    top: 50%;
                    width: 5px;
                    height: 5px;
                    border-radius: 50%;
                    transform: translate(50%, -50%);
                    background: #FFFFFF;
                    box-shadow: 0 0 7px 2px #FFF0B3, 0 0 15px 4px #FFB000;
                }
                .orbit-one { animation: orbitRotate 22s linear infinite; }
                .orbit-two { animation: reverseOrbit 30s linear infinite; }
                .gold-glow { animation: goldPulse 4s ease-in-out infinite; }
                .left-orbit-glow { animation: lineGlow 5s ease-in-out infinite; }
                .gold-card {
                    position: relative;
                    overflow: hidden;
                    transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease;
                }
                .gold-card:hover {
                    border-color: rgba(255,176,0,.55);
                    box-shadow: 0 0 30px rgba(255,176,0,.10);
                    transform: translateY(-3px);
                }
                @media (prefers-reduced-motion: reduce) {
                    .gold-star, .left-shooting-star, .right-shooting-star,
                    .orbit-one, .orbit-two, .gold-glow, .left-orbit-glow {
                        animation: none !important;
                    }
                }
            `}</style>

            {/* Background decorations */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#FFB000]/[0.035] blur-[120px]" />
                <div className="absolute right-0 top-20 h-[500px] w-[500px] rounded-full bg-[#FF7A00]/[0.045] blur-[140px]" />

                {particles.map((particle, index) => (
                    <span
                        key={index}
                        className="gold-star absolute h-1 w-1 rounded-full bg-[#FFF0B3] shadow-[0_0_10px_#FFB000]"
                        style={{
                            top: particle.top,
                            left: particle.left,
                            animationDelay: particle.delay,
                        }}
                    />
                ))}

                <div className="left-shooting-star" style={{ top: "12%", left: "1%" }} />
                <div className="left-shooting-star" style={{ top: "35%", left: "4%", animationDelay: "3s" }} />
                <div className="left-shooting-star" style={{ top: "68%", left: "0%", animationDelay: "5s" }} />
                <div className="left-shooting-star" style={{ top: "88%", left: "8%", animationDelay: "7s" }} />

                <div className="right-shooting-star" style={{ top: "14%", right: "8%", animationDelay: ".5s" }} />
                <div className="right-shooting-star" style={{ top: "22%", left: "48%", animationDelay: "3.5s" }} />
                <div className="right-shooting-star" style={{ top: "42%", right: "3%", animationDelay: "2s" }} />
                <div className="right-shooting-star" style={{ top: "66%", right: "5%", animationDelay: "4.5s" }} />
                <div className="right-shooting-star" style={{ top: "84%", right: "15%", animationDelay: "1.5s" }} />

                <svg
                    className="left-orbit-glow absolute -left-[260px] top-[8%] h-[650px] w-[560px]"
                    viewBox="0 0 560 650"
                    fill="none"
                >
                    <ellipse cx="280" cy="325" rx="245" ry="115" stroke="#FFB000" strokeWidth="1" opacity=".35" transform="rotate(-35 280 325)" />
                    <ellipse cx="280" cy="325" rx="210" ry="175" stroke="#FFF0B3" strokeWidth="1" opacity=".2" transform="rotate(35 280 325)" />
                    <path d="M10 450 Q190 180 520 120" stroke="#FF7A00" strokeWidth="1.2" opacity=".4" />
                    <path d="M0 510 Q200 280 520 210" stroke="#FFB000" strokeWidth="1" opacity=".25" />
                    <path d="M30 180 Q200 400 530 520" stroke="#FFC533" strokeWidth="1" opacity=".2" />
                </svg>
            </div>

            <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10 md:py-10">
                {/* Hero */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative min-h-[410px] overflow-hidden rounded-3xl border border-[#FFB000]/30 bg-gradient-to-br from-[#1D1409] via-[#100E09] to-[#080808] p-6 shadow-[0_0_50px_rgba(255,176,0,.07)] sm:p-8 xl:p-10"
                >
                    <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#FF7A00]/15 blur-[100px]" />
                    <div className="pointer-events-none absolute bottom-[-160px] right-[-40px] h-72 w-[650px] rounded-[50%] border-t border-[#FFB000]/40" />

                    <div className="pointer-events-none absolute right-[-20px] top-0 hidden h-full w-[45%] items-center justify-center xl:flex">
                        <div className="absolute h-[360px] w-[360px] rounded-full bg-[#FF7A00]/10 blur-[100px]" />
                        <div className="orbit-one absolute h-[290px] w-[430px] rounded-[50%] border border-[#FFB000]/35" />
                        <div className="orbit-two absolute h-[240px] w-[390px] rounded-[50%] border border-[#FFF0B3]/20" />
                        <img
                            src="/images/privora-shield.png"
                            alt="Privora radiant golden security shield"
                            className="gold-glow relative z-10 h-full max-h-[390px] w-full object-contain drop-shadow-[0_0_35px_rgba(255,176,0,0.3)]"
                        />
                    </div>

                    <div className="right-shooting-star absolute right-0 top-16" style={{ animationDelay: "2s" }} />

                    <div className="relative z-10 max-w-2xl xl:max-w-[55%]">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FFB000]/35 bg-black/40 px-3 py-2 text-[10px] font-semibold tracking-[0.2em] text-[#FFF0B3]">
                            <Sparkles className="h-3.5 w-3.5" />
                            YOUR PRIVACY WORKSPACE
                        </div>

                        <h1 className="text-3xl font-bold leading-tight sm:text-4xl xl:text-5xl">
                            Take control of
                            <br />
                            <span className="bg-gradient-to-r from-[#FFF0B3] via-[#FFC533] to-[#FF8C00] bg-clip-text text-transparent">
                                your document privacy.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-400">
                            Scan your documents, identify sensitive information and choose exactly what you want to protect before sharing.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/scanner")}
                            className="mt-8 flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#FFF0B3] via-[#FFC533] to-[#FFB000] px-6 py-3.5 text-sm font-bold text-[#170E03] shadow-[0_0_25px_rgba(255,176,0,.25)] transition hover:scale-[1.04] hover:shadow-[0_0_40px_rgba(255,176,0,.4)]"
                        >
                            <Plus className="h-5 w-5" />
                            Start New Scan
                            <ArrowUpRight className="h-4 w-4" />
                        </button>
                    </div>
                </motion.section>

                {/* Statistics */}
                <section className="mt-10">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Privacy Overview</h2>
                            <p className="mt-1 text-xs text-neutral-500">
                                Your document activity at a glance
                            </p>
                        </div>
                        <Activity className="h-5 w-5 text-[#FFB000]" />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;

                            return (
                                <motion.div
                                    key={stat.label}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="gold-card rounded-2xl border border-[#FFB000]/20 bg-gradient-to-br from-[#1A140B] to-[#101010] p-5"
                                >
                                    <div className="relative z-10 flex items-center justify-between">
                                        <p className="text-xs text-neutral-400">{stat.label}</p>
                                        <div className="rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/10 p-2.5">
                                            <Icon className="h-4 w-4 text-[#FFC533]" />
                                        </div>
                                    </div>
                                    <p className="relative z-10 mt-5 text-3xl font-bold">
                                        {stat.value}
                                    </p>
                                    <p className="relative z-10 mt-2 text-[11px] text-neutral-500">
                                        {stat.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* Quick actions */}
                <section className="mt-10 grid gap-5 lg:grid-cols-2">
                    <div className="gold-card rounded-2xl border border-[#FFB000]/20 bg-gradient-to-br from-[#19130B] to-[#101010] p-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/10 p-3">
                                <ScanSearch className="h-5 w-5 text-[#FFC533]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">Document Scanner</h3>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Find sensitive information in your text.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate("/scanner")}
                            className="mt-7 flex w-full items-center justify-between rounded-xl border border-[#FFB000]/20 bg-black/20 px-4 py-3 text-xs font-semibold transition hover:border-[#FFC533]/60 hover:bg-[#FFB000]/[0.06] hover:text-[#FFF0B3]"
                        >
                            Open Scanner
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="gold-card rounded-2xl border border-[#FFB000]/20 bg-gradient-to-br from-[#19130B] to-[#101010] p-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/10 p-3">
                                <FolderLock className="h-5 w-5 text-[#FFC533]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">Secure Vault</h3>
                                <p className="mt-1 text-xs text-neutral-500">
                                    Access your protected documents.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate("/vault")}
                            className="mt-7 flex w-full items-center justify-between rounded-xl border border-[#FFB000]/20 bg-black/20 px-4 py-3 text-xs font-semibold transition hover:border-[#FFC533]/60 hover:bg-[#FFB000]/[0.06] hover:text-[#FFF0B3]"
                        >
                            Open Vault
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </section>

                {/* Recent activity */}
                <section className="gold-card relative mt-10 rounded-2xl border border-[#FFB000]/20 bg-gradient-to-br from-[#19130B] to-[#0E0E0E] p-6">
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold">Recent Activity</h2>
                            <p className="mt-1 text-xs text-neutral-500">
                                Your latest document operations
                            </p>
                        </div>
                        <FileText className="h-5 w-5 text-[#FFC533]" />
                    </div>

                    {recentActivities.length > 0 ? (
                        <div className="relative z-10 mt-5 space-y-3">
                            {recentActivities.map((activity) => (
                                <div
                                    key={activity.id}
                                    className="flex items-center gap-3 rounded-xl border border-[#FFB000]/15 bg-black/25 p-4"
                                >
                                    <div className="rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/10 p-2.5">
                                        {activity.type === "protect" ? (
                                            <ShieldCheck className="h-4 w-4 text-[#FFC533]" />
                                        ) : activity.type === "vault" ? (
                                            <LockKeyhole className="h-4 w-4 text-[#FFC533]" />
                                        ) : (
                                            <FileSearch className="h-4 w-4 text-[#FFC533]" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-neutral-200">
                                            {activity.description}
                                        </p>
                                        <p className="mt-1 truncate text-xs text-neutral-500">
                                            {activity.fileName}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[10px] text-neutral-500">
                                        {formatTime(activity.createdAt)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="relative z-10 flex flex-col items-center justify-center py-12 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFB000]/25 bg-[#FFB000]/[0.07]">
                                <FileText className="h-6 w-6 text-[#FFC533]/80" />
                            </div>
                            <p className="text-sm font-medium text-neutral-300">
                                No activity yet
                            </p>
                            <p className="mt-2 max-w-xs text-xs leading-6 text-neutral-500">
                                Your document scanning and redaction activity will appear here.
                            </p>
                            <button
                                type="button"
                                onClick={() => navigate("/scanner")}
                                className="mt-5 text-xs font-semibold text-[#FFC533] transition hover:text-[#FFF0B3]"
                            >
                                Scan your first document →
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default Dashboard;