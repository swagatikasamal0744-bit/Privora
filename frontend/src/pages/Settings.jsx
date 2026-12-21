
import { useState } from "react";
import {
    UserRound,
    ShieldCheck,
    Bell,
    Settings2,
    Save,
    LockKeyhole,
    Eye,
    EyeOff,
    Check,
    Sparkles,
    Fingerprint,
    ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";

const initialSettings = {
    name: "Privora User",
    email: "user@example.com",
    emailNotifications: true,
    scanNotifications: true,
    securityAlerts: true,
    autoRedact: false,
    confirmRedaction: true,
};

const sections = [
    { id: "profile", label: "Profile", icon: UserRound },
    { id: "privacy", label: "Privacy & Security", icon: ShieldCheck },
    { id: "notifications", label: "Notifications", icon: Bell },
];

function loadSettings() {
    try {
        const stored = localStorage.getItem("privora-settings");

        if (!stored) return initialSettings;

        const parsed = JSON.parse(stored);
        const settings = { ...initialSettings, ...parsed };

        // Ensure that only one redaction mode is active.
        if (settings.autoRedact) {
            settings.confirmRedaction = false;
        } else {
            settings.confirmRedaction = true;
        }

        return settings;
    } catch {
        return initialSettings;
    }
}

function Settings() {
    const [activeSection, setActiveSection] = useState("profile");
    const [settings, setSettings] = useState(loadSettings);
    const [saved, setSaved] = useState(false);
    const [showEmail, setShowEmail] = useState(false);

    const updateSetting = (key, value) => {
        setSettings((prev) => ({
            ...prev,
            [key]: value,
        }));

        setSaved(false);
    };

    const selectRedactionMode = (mode) => {
        setSettings((prev) => ({
            ...prev,
            autoRedact: mode === "automatic",
            confirmRedaction: mode === "confirm",
        }));

        setSaved(false);
    };

    const handleSave = () => {
        try {
            localStorage.setItem(
                "privora-settings",
                JSON.stringify(settings)
            );

            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch {
            alert("Unable to save settings in this browser.");
        }
    };

    const Toggle = ({ value, onChange }) => (
        <button
            type="button"
            onClick={() => onChange(!value)}
            aria-pressed={value}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-300 ${value ? "bg-[#D6A93D]" : "bg-white/15"
                }`}
        >
            <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-all duration-300 ${value ? "left-6" : "left-1"
                    }`}
            />
        </button>
    );

    const SettingRow = ({ title, description, value, onChange }) => (
        <div className="flex items-center justify-between gap-5 border-b border-white/[0.07] py-5 last:border-0">
            <div>
                <h4 className="text-sm font-medium text-white">{title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-white/45">
                    {description}
                </p>
            </div>

            <Toggle value={value} onChange={onChange} />
        </div>
    );

    const SectionHeading = ({ icon: Icon, title, description }) => (
        <div className="mb-7 flex items-start gap-4">
            <div className="rounded-xl border border-[#D6A93D]/30 bg-[#D6A93D]/10 p-3">
                <Icon size={21} className="text-[#E5BC62]" />
            </div>

            <div>
                <h2 className="text-xl font-semibold text-white">{title}</h2>
                <p className="mt-1 text-sm text-white/45">{description}</p>
            </div>
        </div>
    );

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#080808] text-white">
            {/* Background */}
            <div
                className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/settings-background.png')",
                    filter: "brightness(1.5) saturate(1.65) contrast(1.18)",
                    transform: "scale(1.03)",
                }}
            />

            <div
                className="pointer-events-none fixed inset-0"
                style={{
                    background: `
                        radial-gradient(
                            ellipse at center,
                            rgba(5, 5, 5, 0.38) 0%,
                            rgba(5, 5, 5, 0.22) 45%,
                            rgba(5, 5, 5, 0.08) 100%
                        ),
                        linear-gradient(
                            180deg,
                            rgba(5, 5, 5, 0.08) 0%,
                            rgba(5, 5, 5, 0.18) 100%
                        )
                    `,
                }}
            />

            {/* Main content */}
            <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">

                {/* Page header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-10"
                >
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.3em] text-[#F0C96C]">
                        <Sparkles size={14} />
                        PERSONALIZE YOUR EXPERIENCE
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Settings<span className="text-[#E4B84F]">.</span>
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
                        Manage your account, customize your workspace, and control how
                        Privora protects your privacy.
                    </p>
                </motion.div>

                {/* Settings layout */}
                <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">

                    {/* Navigation sidebar */}
                    <motion.aside
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="rounded-2xl border border-[#D6A93D]/30 bg-black/85 p-3 shadow-2xl backdrop-blur-md"
                    >
                        <p className="px-4 pb-3 pt-3 text-[10px] font-semibold tracking-[0.25em] text-white/40">
                            GENERAL
                        </p>

                        <div className="space-y-1">
                            {sections.map((section) => {
                                const Icon = section.icon;
                                const active = activeSection === section.id;

                                return (
                                    <button
                                        key={section.id}
                                        onClick={() => setActiveSection(section.id)}
                                        className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm transition-all duration-300 ${active
                                                ? "border border-[#D6A93D]/35 bg-[#D6A93D]/15 text-[#F0C96C]"
                                                : "text-white/65 hover:bg-white/[0.08] hover:text-white"
                                            }`}
                                    >
                                        <span className="flex items-center gap-3">
                                            <Icon size={18} />
                                            {section.label}
                                        </span>

                                        {active && <ChevronRight size={16} />}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-6 rounded-xl border border-[#D6A93D]/20 bg-gradient-to-br from-[#D6A93D]/15 to-transparent p-4">
                            <Fingerprint size={22} className="mb-3 text-[#E5BC62]" />
                            <p className="text-sm font-medium text-white">
                                Privacy first.
                            </p>
                            <p className="mt-1 text-xs leading-5 text-white/50">
                                Your data deserves complete control.
                            </p>
                        </div>
                    </motion.aside>

                    {/* Settings panel */}
                    <motion.main
                        key={activeSection}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="min-w-0 rounded-2xl border border-[#D6A93D]/30 bg-black/85 p-5 shadow-2xl backdrop-blur-md sm:p-8"
                    >

                        {/* PROFILE */}
                        {activeSection === "profile" && (
                            <>
                                <SectionHeading
                                    icon={UserRound}
                                    title="Profile Settings"
                                    description="Manage your personal account information."
                                />

                                <div className="mb-8 flex flex-wrap items-center gap-5 rounded-xl border border-white/10 bg-white/[0.04] p-5">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6A93D]/40 bg-gradient-to-br from-[#E7C46B]/20 to-[#8A641E]/10">
                                        <UserRound size={30} className="text-[#E5BC62]" />
                                    </div>

                                    <div>
                                        <h3 className="font-semibold text-white">
                                            {settings.name}
                                        </h3>
                                        <p className="mt-1 text-xs text-white/50">
                                            Privora account
                                        </p>
                                        <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium tracking-wider text-[#D6A93D]">
                                            <Check size={12} /> ACCOUNT PROFILE
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-white/70">
                                            Display Name
                                        </label>

                                        <input
                                            value={settings.name}
                                            onChange={(e) =>
                                                updateSetting("name", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-[#D6A93D]/70"
                                            placeholder="Enter your name"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-white/70">
                                            Email Address
                                        </label>

                                        <div className="relative">
                                            <input
                                                type={showEmail ? "text" : "password"}
                                                value={settings.email}
                                                onChange={(e) =>
                                                    updateSetting("email", e.target.value)
                                                }
                                                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-[#D6A93D]/70"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowEmail(!showEmail)}
                                                aria-label={showEmail ? "Hide email" : "Show email"}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#E5BC62]"
                                            >
                                                {showEmail ? (
                                                    <EyeOff size={17} />
                                                ) : (
                                                    <Eye size={17} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* PRIVACY & SECURITY */}
                        {activeSection === "privacy" && (
                            <>
                                <SectionHeading
                                    icon={ShieldCheck}
                                    title="Privacy & Security"
                                    description="Choose how Privora handles detected sensitive information."
                                />

                                <div className="mb-6 flex items-start gap-4 rounded-xl border border-[#D6A93D]/25 bg-[#D6A93D]/10 p-4">
                                    <LockKeyhole
                                        size={22}
                                        className="shrink-0 text-[#E5BC62]"
                                    />

                                    <div>
                                        <h3 className="text-sm font-medium text-[#E5BC62]">
                                            Your privacy matters
                                        </h3>
                                        <p className="mt-1 text-xs leading-5 text-white/60">
                                            Choose one redaction workflow. Automatic mode
                                            protects every detected item, while confirmation
                                            mode lets you review findings first.
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">
                                                Automatic Redaction
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-white/45">
                                                Automatically redact all detected sensitive
                                                information without showing a selection list.
                                            </p>
                                        </div>

                                        <Toggle
                                            value={settings.autoRedact}
                                            onChange={() =>
                                                selectRedactionMode("automatic")
                                            }
                                        />
                                    </div>

                                    {settings.autoRedact && (
                                        <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-400/20 bg-green-400/10 p-3 text-xs text-green-300">
                                            <Check size={15} />
                                            Automatic redaction is selected.
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">
                                                Confirm Before Redaction
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-white/45">
                                                Review detected information and choose what
                                                to redact before applying changes.
                                            </p>
                                        </div>

                                        <Toggle
                                            value={settings.confirmRedaction}
                                            onChange={() =>
                                                selectRedactionMode("confirm")
                                            }
                                        />
                                    </div>

                                    {settings.confirmRedaction && (
                                        <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-400/20 bg-green-400/10 p-3 text-xs text-green-300">
                                            <Check size={15} />
                                            Confirmation mode is selected.
                                        </div>
                                    )}
                                </div>

                                <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-5">
                                    <div className="flex items-center gap-3">
                                        <Fingerprint
                                            className="text-[#D6A93D]"
                                            size={22}
                                        />

                                        <div>
                                            <h3 className="text-sm font-medium">
                                                Security information
                                            </h3>
                                            <p className="mt-1 text-xs text-white/50">
                                                Actual encryption and secure storage depend
                                                on backend integration.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* NOTIFICATIONS */}
                        {activeSection === "notifications" && (
                            <>
                                <SectionHeading
                                    icon={Bell}
                                    title="Notifications"
                                    description="Choose which updates you want to receive."
                                />

                                <SettingRow
                                    title="Email Notifications"
                                    description="Receive important updates through email."
                                    value={settings.emailNotifications}
                                    onChange={(value) =>
                                        updateSetting("emailNotifications", value)
                                    }
                                />

                                <SettingRow
                                    title="Scan Notifications"
                                    description="Get notified when a document scan is completed."
                                    value={settings.scanNotifications}
                                    onChange={(value) =>
                                        updateSetting("scanNotifications", value)
                                    }
                                />

                                <SettingRow
                                    title="Security Alerts"
                                    description="Receive alerts about important security events."
                                    value={settings.securityAlerts}
                                    onChange={(value) =>
                                        updateSetting("securityAlerts", value)
                                    }
                                />
                            </>
                        )}

                        {/* SAVE BUTTON */}
                        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                            <p className="text-xs text-white/45">
                                Changes are saved locally in this browser.
                            </p>

                            <button
                                onClick={handleSave}
                                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E5BC62] to-[#B8862B] px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-[#D6A93D]/20 transition hover:brightness-110 active:scale-[0.98]"
                            >
                                {saved ? <Check size={17} /> : <Save size={17} />}
                                {saved ? "Changes Saved" : "Save Changes"}
                            </button>
                        </div>
                    </motion.main>
                </div>

                {/* Footer */}
                <div className="mt-8 flex items-center justify-center gap-2 text-[10px] tracking-[0.25em] text-white/45">
                    <Settings2 size={13} />
                    PRIVORA · YOUR PRIVACY, YOUR CONTROL
                </div>
            </div>
        </div>
    );
}

export default Settings;
