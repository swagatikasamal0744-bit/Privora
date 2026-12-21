
import { useRef, useState } from "react";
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
    KeyRound,
    Camera,
    Trash2,
    Upload,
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

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("privora-current-user") || "null");
    } catch {
        return null;
    }
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("privora-users") || "[]");
    } catch {
        return [];
    }
}

function loadSettings() {
    try {
        const stored = localStorage.getItem("privora-settings");
        const parsed = stored ? JSON.parse(stored) : {};
        const currentUser = getCurrentUser();

        const settings = {
            ...initialSettings,
            ...parsed,
            ...(currentUser
                ? {
                    name: currentUser.name || "",
                    email: currentUser.email || "",
                }
                : {}),
        };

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

function toHex(bytes) {
    return Array.from(bytes)
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
}

function fromHex(hex) {
    return new Uint8Array(
        hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16))
    );
}

async function hashPassword(password, salt) {
    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const bits = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: 150000,
            hash: "SHA-256",
        },
        key,
        256
    );

    return toHex(new Uint8Array(bits));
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

function Settings() {
    const [activeSection, setActiveSection] = useState("profile");
    const [settings, setSettings] = useState(loadSettings);
    const [saved, setSaved] = useState(false);
    const [showEmail, setShowEmail] = useState(false);

    // Profile picture
    const fileInputRef = useRef(null);
    const [profilePicture, setProfilePicture] = useState(
        () => getCurrentUser()?.profilePicture || ""
    );
    const [pictureError, setPictureError] = useState("");

    // Change password states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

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

    // Upload and preview profile picture
    const handlePictureChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setPictureError("");

        if (!file.type.startsWith("image/")) {
            setPictureError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        // Keep the image small enough for browser localStorage.
        if (file.size > 1024 * 1024) {
            setPictureError("Image size must be 1 MB or less.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                setProfilePicture(reader.result);
                setSaved(false);
            }
        };

        reader.onerror = () => {
            setPictureError("Unable to read this image. Please try again.");
        };

        reader.readAsDataURL(file);
        event.target.value = "";
    };

    // Remove profile picture
    const handleRemovePicture = () => {
        setProfilePicture("");
        setPictureError("");
        setSaved(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Save profile and settings
    const handleSave = () => {
        try {
            const loggedInUser = getCurrentUser();

            if (!loggedInUser) {
                alert("Please log in to save your profile.");
                return;
            }

            if (!settings.name.trim()) {
                alert("Please enter your display name.");
                return;
            }

            const updatedUser = {
                ...loggedInUser,
                name: settings.name.trim(),
                profilePicture,
            };

            const users = getUsers();

            const updatedUsers = users.map((user) =>
                user.id === loggedInUser.id
                    ? {
                        ...user,
                        name: settings.name.trim(),
                        profilePicture,
                    }
                    : user
            );

            localStorage.setItem(
                "privora-users",
                JSON.stringify(updatedUsers)
            );

            localStorage.setItem(
                "privora-current-user",
                JSON.stringify(updatedUser)
            );

            localStorage.setItem(
                "privora-settings",
                JSON.stringify({
                    ...settings,
                    name: settings.name.trim(),
                    email: loggedInUser.email,
                })
            );

            setSettings((prev) => ({
                ...prev,
                name: settings.name.trim(),
                email: loggedInUser.email,
            }));

            // Update the shared WorkspaceLayout header immediately.
            window.dispatchEvent(
                new Event("privora-profile-updated")
            );

            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch (error) {
            console.error("Settings save error:", error);
            alert(
                "Unable to save settings. Try using a smaller profile picture."
            );
        }
    };

    const handleChangePassword = async (event) => {
        event.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword === currentPassword) {
            setPasswordError("Your new password must be different.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        setPasswordLoading(true);

        try {
            const loggedInUser = getCurrentUser();

            if (!loggedInUser) {
                setPasswordError("Please log in again.");
                return;
            }

            const users = getUsers();

            const userIndex = users.findIndex(
                (user) => user.id === loggedInUser.id
            );

            if (userIndex === -1) {
                setPasswordError("Account not found. Please sign up again.");
                return;
            }

            const account = users[userIndex];

            const salt = fromHex(account.salt);
            const enteredHash = await hashPassword(currentPassword, salt);

            if (enteredHash !== account.passwordHash) {
                setPasswordError("Your current password is incorrect.");
                return;
            }

            const newSalt = crypto.getRandomValues(new Uint8Array(16));
            const newHash = await hashPassword(newPassword, newSalt);

            users[userIndex] = {
                ...account,
                salt: toHex(newSalt),
                passwordHash: newHash,
            };

            localStorage.setItem("privora-users", JSON.stringify(users));

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setPasswordSuccess("Your password has been changed successfully.");
        } catch (error) {
            console.error("Password change error:", error);
            setPasswordError("Unable to change password. Please try again.");
        } finally {
            setPasswordLoading(false);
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

                                {/* PROFILE PICTURE */}
                                <div className="mb-8 rounded-xl border border-[#D6A93D]/25 bg-white/[0.04] p-5 sm:p-6">
                                    <h3 className="mb-5 text-sm font-semibold text-white">
                                        Profile Picture
                                    </h3>

                                    <div className="flex flex-wrap items-center gap-5">
                                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D6A93D]/50 bg-gradient-to-br from-[#E7C46B]/20 to-[#8A641E]/10 shadow-lg shadow-[#D6A93D]/10">
                                            {profilePicture ? (
                                                <img
                                                    src={profilePicture}
                                                    alt="Your profile"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-2xl font-bold text-[#E5BC62]">
                                                    {getInitials(settings.name)}
                                                </span>
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium text-white">
                                                Customize your profile
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-white/45">
                                                Upload a picture to personalize your Privora
                                                account. JPG, PNG or other image formats up to 1 MB.
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-3">
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handlePictureChange}
                                                    className="hidden"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E5BC62] to-[#B8862B] px-4 py-2.5 text-xs font-semibold text-black transition hover:brightness-110"
                                                >
                                                    {profilePicture ? (
                                                        <Camera size={15} />
                                                    ) : (
                                                        <Upload size={15} />
                                                    )}

                                                    {profilePicture
                                                        ? "Change Picture"
                                                        : "Upload Picture"}
                                                </button>

                                                {profilePicture && (
                                                    <button
                                                        type="button"
                                                        onClick={handleRemovePicture}
                                                        className="flex items-center gap-2 rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-2.5 text-xs font-medium text-red-400 transition hover:bg-red-400/20"
                                                    >
                                                        <Trash2 size={15} />
                                                        Remove Picture
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {pictureError && (
                                        <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-400">
                                            {pictureError}
                                        </p>
                                    )}

                                    <p className="mt-4 text-[11px] text-white/35">
                                        Your picture will appear in the top-right corner of your workspace after saving.
                                    </p>
                                </div>

                                {/* ACCOUNT INFORMATION */}
                                <div className="mb-8 flex flex-wrap items-center gap-5 rounded-xl border border-white/10 bg-white/[0.04] p-5">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D6A93D]/40 bg-gradient-to-br from-[#E7C46B]/20 to-[#8A641E]/10">
                                        {profilePicture ? (
                                            <img
                                                src={profilePicture}
                                                alt="Profile"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <UserRound
                                                size={30}
                                                className="text-[#E5BC62]"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-white">
                                            {settings.name}
                                        </h3>

                                        <p className="mt-1 break-all text-xs text-white/50">
                                            {settings.email}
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
                                                readOnly
                                                className="w-full cursor-not-allowed rounded-xl border border-white/15 bg-black/40 px-4 py-3 pr-12 text-sm text-white/70 outline-none"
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

                                        <p className="mt-2 text-xs text-white/40">
                                            Email is linked to your registered account.
                                        </p>
                                    </div>
                                </div>

                                {/* CHANGE PASSWORD */}
                                <div className="mt-10 border-t border-white/10 pt-8">
                                    <div className="mb-6 flex items-start gap-4">
                                        <div className="rounded-xl border border-[#D6A93D]/30 bg-[#D6A93D]/10 p-3">
                                            <KeyRound size={21} className="text-[#E5BC62]" />
                                        </div>

                                        <div>
                                            <h2 className="text-xl font-semibold text-white">
                                                Change Password
                                            </h2>
                                            <p className="mt-1 text-sm text-white/45">
                                                Update your account password securely.
                                            </p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleChangePassword} className="space-y-5">
                                        <div>
                                            <label className="mb-2 block text-xs font-medium text-white/70">
                                                Current Password
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type={showCurrentPassword ? "text" : "password"}
                                                    value={currentPassword}
                                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                                    placeholder="Enter current password"
                                                    autoComplete="current-password"
                                                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-[#D6A93D]/70"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#E5BC62]"
                                                    aria-label="Toggle current password visibility"
                                                >
                                                    {showCurrentPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-medium text-white/70">
                                                New Password
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type={showNewPassword ? "text" : "password"}
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    placeholder="Enter new password (minimum 8 characters)"
                                                    autoComplete="new-password"
                                                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-[#D6A93D]/70"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#E5BC62]"
                                                    aria-label="Toggle new password visibility"
                                                >
                                                    {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-medium text-white/70">
                                                Confirm New Password
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    placeholder="Confirm your new password"
                                                    autoComplete="new-password"
                                                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-[#D6A93D]/70"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#E5BC62]"
                                                    aria-label="Toggle confirm password visibility"
                                                >
                                                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                                </button>
                                            </div>
                                        </div>

                                        {passwordError && (
                                            <p className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-400">
                                                {passwordError}
                                            </p>
                                        )}

                                        {passwordSuccess && (
                                            <p className="rounded-lg border border-green-400/20 bg-green-400/10 p-3 text-sm text-green-400">
                                                <Check size={15} className="mr-2 inline" />
                                                {passwordSuccess}
                                            </p>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={passwordLoading}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-[#D6A93D]/40 bg-[#D6A93D]/10 px-6 py-3 text-sm font-semibold text-[#E5BC62] transition hover:bg-[#D6A93D]/20 disabled:opacity-50"
                                        >
                                            <LockKeyhole size={16} />
                                            {passwordLoading ? "Updating Password..." : "Update Password"}
                                        </button>
                                    </form>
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
                                            onChange={() => selectRedactionMode("automatic")}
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
                                            onChange={() => selectRedactionMode("confirm")}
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
                                        <Fingerprint className="text-[#D6A93D]" size={22} />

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
                        {activeSection !== "profile" && (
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
                        )}

                        {activeSection === "profile" && (
                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                                <p className="text-xs text-white/45">
                                    Your profile changes are saved to your account.
                                </p>

                                <button
                                    onClick={handleSave}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E5BC62] to-[#B8862B] px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-[#D6A93D]/20 transition hover:brightness-110 active:scale-[0.98]"
                                >
                                    {saved ? <Check size={17} /> : <Save size={17} />}
                                    {saved ? "Changes Saved" : "Save Profile"}
                                </button>
                            </div>
                        )}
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
