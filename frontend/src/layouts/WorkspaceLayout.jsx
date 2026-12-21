
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    LayoutDashboard,
    FileSearch,
    FolderLock,
    Settings,
    Menu,
    X,
    Sparkles,
    UserRound,
} from "lucide-react";

const navigation = [
    { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Document Scanner", icon: FileSearch, path: "/scanner" },
    { label: "Secure Vault", icon: FolderLock, path: "/vault" },
    { label: "Settings", icon: Settings, path: "/settings" },
];

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem("privora-current-user")) || {};
    } catch {
        return {};
    }
}

function getInitials(name) {
    if (!name) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function WorkspaceLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [user, setUser] = useState(getStoredUser);

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const updateUser = () => {
            setUser(getStoredUser());
        };

        window.addEventListener("privora-profile-updated", updateUser);
        window.addEventListener("storage", updateUser);

        return () => {
            window.removeEventListener("privora-profile-updated", updateUser);
            window.removeEventListener("storage", updateUser);
        };
    }, []);

    const currentPage =
        navigation.find((item) => item.path === location.pathname)?.label ||
        (location.pathname === "/results" ? "Scan Results" : "Workspace");

    return (
        <div className="min-h-screen bg-[#080808] text-[#F5F5F5]">

            {/* Mobile backdrop */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar backdrop"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#FFB000]/20 bg-[#0B0B0B]/95 shadow-[5px_0_35px_rgba(255,176,0,0.05)] backdrop-blur-xl transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-20 items-center justify-between border-b border-[#FFB000]/15 px-7">
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-3"
                    >
                        <ShieldCheck className="h-8 w-8 text-[#FFB000] drop-shadow-[0_0_10px_rgba(255,176,0,.6)]" />

                        <span className="text-xl font-bold tracking-[0.18em]">
                            PRIV<span className="text-[#FFB000]">ORA</span>
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-2 text-neutral-400 transition hover:bg-[#FFB000]/10 hover:text-[#FFC533]"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="px-5 pt-8">
                    <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.25em] text-neutral-500">
                        WORKSPACE
                    </p>

                    <div className="space-y-2">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = location.pathname === item.path;

                            return (
                                <button
                                    key={item.path}
                                    type="button"
                                    onClick={() => {
                                        navigate(item.path);
                                        setSidebarOpen(false);
                                    }}
                                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${active
                                            ? "border border-[#FFB000]/40 bg-gradient-to-r from-[#FFB000]/15 to-transparent font-semibold text-[#FFF0B3] shadow-[0_0_18px_rgba(255,176,0,.07)]"
                                            : "text-neutral-400 hover:bg-[#FFB000]/[0.06] hover:text-[#FFC533]"
                                        }`}
                                >
                                    <Icon className="h-5 w-5" />
                                    {item.label}

                                    {active && (
                                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#FFB000] shadow-[0_0_10px_#FFB000]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-auto p-5">
                    <div className="relative overflow-hidden rounded-2xl border border-[#FFB000]/30 bg-gradient-to-br from-[#2A1907] via-[#171008] to-[#0D0D0D] p-5">
                        <div className="absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-[#FF7A00]/20 blur-2xl" />

                        <div className="relative z-10">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/10">
                                <Sparkles className="h-5 w-5 text-[#FFF0B3]" />
                            </div>

                            <h3 className="text-sm font-semibold text-[#FFC533]">
                                Privacy matters.
                            </h3>

                            <p className="mt-2 text-xs leading-5 text-neutral-400">
                                Review sensitive information before sharing your documents.
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-center text-[10px] tracking-wider text-neutral-600">
                        PRIVORA © 2026
                    </p>
                </div>
            </aside>

            {/* Main area */}
            <main
                className={`min-h-screen transition-[margin] duration-300 ${sidebarOpen ? "lg:ml-72" : "lg:ml-0"
                    }`}
            >
                {/* Shared top navigation */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#FFB000]/15 bg-[#090909]/90 px-5 backdrop-blur-xl md:px-10">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen((open) => !open)}
                            className="rounded-xl border border-[#FFB000]/25 bg-[#FFB000]/[0.07] p-2.5 text-[#FFB000] transition hover:bg-[#FFB000]/15"
                            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                            title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>

                        <div>
                            <p className="text-sm text-neutral-500">Workspace</p>
                            <p className="text-sm font-semibold">{currentPage}</p>
                        </div>
                    </div>

                    {/* User profile */}
                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-xs font-semibold">
                                Welcome{user.name ? `, ${user.name}` : ""}
                            </p>
                            <p className="text-[10px] text-neutral-500">
                                Privacy workspace
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/settings")}
                            title="Open profile settings"
                            aria-label="Open profile settings"
                            className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#FFB000]/40 bg-[#FFB000]/10 text-[#FFC533] transition hover:border-[#FFC533] hover:shadow-[0_0_15px_rgba(255,176,0,0.2)]"
                        >
                            {user.profilePicture ? (
                                <img
                                    src={user.profilePicture}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : user.name ? (
                                <span className="text-sm font-bold">
                                    {getInitials(user.name)}
                                </span>
                            ) : (
                                <UserRound className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </header>

                {/* Individual page content */}
                <Outlet />
            </main>
        </div>
    );
}

export default WorkspaceLayout;
