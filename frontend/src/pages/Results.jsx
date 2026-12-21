
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
    ArrowLeft,
    ShieldCheck,
    ScanSearch,
    Mail,
    Phone,
    Check,
    Copy,
    Download,
    Eye,
    EyeOff,
    FileText,
    RefreshCw,
    AlertCircle,
    LockKeyhole,
    CheckCircle2,
    CreditCard,
    User,
    MapPin,
    CalendarDays,
    FileBadge,
    IdCard,
    GraduationCap,
    BriefcaseBusiness,
    KeyRound,
    ShieldAlert,
    HeartPulse,
    Wallet,
    Building2,
    Fingerprint,
    Smartphone,
    Hash,
    Globe,
    Sparkles,
    Car,
    ChevronDown,
    ChevronUp,
    ListFilter,
} from "lucide-react";

import { detectSensitiveInfo } from "../utils/detectSensitiveInfo";
import {
    detectSensitiveInfoApi,
    redactDocumentDownloadApi,
    redactFileDownloadApi,
} from "../utils/api";

const CATEGORY_INFO = {
    EMAIL: { label: "Email Address", icon: Mail, color: "text-cyan-300" },
    PHONE: { label: "Phone Number", icon: Phone, color: "text-green-300" },
    AADHAAR: { label: "Aadhaar Number", icon: Fingerprint, color: "text-orange-300" },
    PAN: { label: "PAN Number", icon: IdCard, color: "text-yellow-300" },
    CARD: { label: "Card Number", icon: CreditCard, color: "text-red-300" },
    BANK_ACCOUNT: { label: "Bank Account", icon: Building2, color: "text-amber-300" },
    IFSC: { label: "IFSC Code", icon: Hash, color: "text-purple-300" },
    UPI: { label: "UPI ID", icon: Smartphone, color: "text-pink-300" },
    PERSON: { label: "Person Name", icon: User, color: "text-yellow-200" },
    ADDRESS: { label: "Address", icon: MapPin, color: "text-orange-300" },
    DATE_OF_BIRTH: { label: "Date of Birth / Date", icon: CalendarDays, color: "text-pink-300" },
    PASSPORT: { label: "Passport Number", icon: FileBadge, color: "text-amber-300" },
    DRIVING_LICENSE: { label: "Driving Licence", icon: IdCard, color: "text-cyan-300" },
    STUDENT_ID: { label: "Student ID", icon: GraduationCap, color: "text-violet-300" },
    EMPLOYEE_ID: { label: "Employee ID", icon: BriefcaseBusiness, color: "text-blue-300" },
    PASSWORD: { label: "Password", icon: KeyRound, color: "text-red-300" },
    API_KEY: { label: "API Key / Secret", icon: ShieldAlert, color: "text-red-400" },
    AWS_KEY: { label: "AWS Access Key", icon: LockKeyhole, color: "text-orange-300" },
    GITHUB_TOKEN: { label: "GitHub Token", icon: LockKeyhole, color: "text-orange-300" },
    GOOGLE_API_KEY: { label: "Google API Key", icon: LockKeyhole, color: "text-orange-300" },
    JWT: { label: "JWT Token", icon: ShieldAlert, color: "text-red-300" },
    BEARER_TOKEN: { label: "Bearer Token", icon: ShieldAlert, color: "text-red-300" },
    PRIVATE_KEY: { label: "Private Key", icon: KeyRound, color: "text-red-400" },
    MEDICAL_INFO: { label: "Medical Information", icon: HeartPulse, color: "text-pink-300" },
    SALARY: { label: "Salary / Income", icon: Wallet, color: "text-green-300" },
    INSURANCE: { label: "Insurance Details", icon: ShieldCheck, color: "text-blue-300" },
    GSTIN: { label: "GST Number", icon: Building2, color: "text-yellow-300" },
    TAN: { label: "Tax Account Number", icon: FileBadge, color: "text-amber-300" },
    IPV4: { label: "IPv4 Address", icon: Globe, color: "text-cyan-300" },
    IPV6: { label: "IPv6 Address", icon: Globe, color: "text-cyan-300" },
    VEHICLE_REGISTRATION: { label: "Vehicle Registration", icon: Car, color: "text-orange-300" },
    TRANSACTION_ID: { label: "Transaction ID", icon: Wallet, color: "text-green-300" },
    SOCIAL_MEDIA_ID: { label: "Social Media ID", icon: User, color: "text-pink-300" },
    GPS_COORDINATES: { label: "GPS Coordinates", icon: MapPin, color: "text-purple-300" },
    SENSITIVE_URL: { label: "Sensitive URL", icon: LockKeyhole, color: "text-red-300" },
};

function getSavedRedactionMode() {
    try {
        const settings = JSON.parse(
            localStorage.getItem("privora-settings") || "{}"
        );

        return settings.autoRedact === true ? "automatic" : "confirm";
    } catch {
        return "confirm";
    }
}

function Results() {
    const location = useLocation();
    const navigate = useNavigate();

    const documentText = location.state?.documentText || "";
    const fileName = location.state?.fileName || "Untitled Document";
    const sourceFile = location.state?.sourceFile || null;

    // Read the redaction mode saved in Settings.
    const [redactionMode] = useState(getSavedRedactionMode);

    const automaticMode = redactionMode === "automatic";

    const [selectedIds, setSelectedIds] = useState(null);
    const [showRedacted, setShowRedacted] = useState(automaticMode);
    const [copied, setCopied] = useState(false);
    const [downloaded, setDownloaded] = useState(false);
    const [applied, setApplied] = useState(automaticMode);
    const [expandedCategory, setExpandedCategory] = useState(null);

    const [detections, setDetections] = useState([]);
    const [detectError, setDetectError] = useState("");

    useEffect(() => {
        let cancelled = false;
        const run = async () => {
            if (!documentText) {
                setDetections([]);
                return;
            }
            setDetectError("");
            // Prefer backend detection (for integration). Fall back to local detector.
            try {
                const data = await detectSensitiveInfoApi(documentText);
                const items = Array.isArray(data?.items) ? data.items : [];
                const normalized = items.map((it, idx) => ({
                    id: it.id ?? idx + 1,
                    type: it.type,
                    value: it.value,
                    start: it.start,
                    end: it.end,
                    confidence: it.confidence || "high",
                    selected: true,
                }));
                if (!cancelled) setDetections(normalized);
            } catch (err) {
                console.warn("Backend detection failed, using local detector:", err?.message || err);
                if (!cancelled) {
                    setDetectError("Backend detection unavailable; using local detection.");
                    setDetections(detectSensitiveInfo(documentText));
                }
            }
        };
        run();
        return () => { cancelled = true; };
    }, [documentText]);

    // All detections are selected by default.
    const activeIds = useMemo(
        () =>
            selectedIds === null
                ? new Set(detections.map((item) => item.id))
                : selectedIds,
        [selectedIds, detections]
    );

    const selectedCount = activeIds.size;

    const categoryCounts = useMemo(() => {
        return detections.reduce((acc, item) => {
            acc[item.type] = (acc[item.type] || 0) + 1;
            return acc;
        }, {});
    }, [detections]);

    // Create the redacted document.
    const redactedText = useMemo(() => {
        const selectedDetections = detections
            .filter((item) => activeIds.has(item.id))
            .sort((a, b) => b.start - a.start);

        let result = documentText;

        for (const item of selectedDetections) {
            if (
                !Number.isInteger(item.start) ||
                !Number.isInteger(item.end) ||
                item.start < 0 ||
                item.end > result.length ||
                item.end <= item.start
            ) {
                continue;
            }

            result =
                result.slice(0, item.start) +
                "[REDACTED]" +
                result.slice(item.end);
        }

        return result;
    }, [documentText, detections, activeIds]);

    const selectAll = () => {
        setSelectedIds(null);
        setApplied(false);
        setShowRedacted(false);
    };

    const deselectAll = () => {
        setSelectedIds(new Set());
        setApplied(false);
        setShowRedacted(false);
    };

    const toggleDetection = (item) => {
        setSelectedIds((previous) => {
            const next =
                previous === null
                    ? new Set(detections.map((detection) => detection.id))
                    : new Set(previous);

            if (next.has(item.id)) {
                next.delete(item.id);
            } else {
                next.add(item.id);
            }

            return next;
        });

        setApplied(false);
        setShowRedacted(false);
    };

    const toggleCategory = (type) => {
        setExpandedCategory((previous) =>
            previous === type ? null : type
        );
    };

    // Finds the surrounding line or paragraph for a detection.
    const getContext = (item) => {
        const start = item.start;
        const end = item.end;

        if (
            !Number.isInteger(start) ||
            !Number.isInteger(end) ||
            start < 0 ||
            end > documentText.length ||
            end <= start
        ) {
            return "Location information is unavailable for this detection.";
        }

        const lineStart = documentText.lastIndexOf("\n", start - 1) + 1;

        const nextNewLine = documentText.indexOf("\n", end);
        const lineEnd =
            nextNewLine === -1 ? documentText.length : nextNewLine;

        let context = documentText.slice(lineStart, lineEnd).trim();

        if (!context) {
            context = documentText.slice(
                Math.max(0, start - 60),
                Math.min(documentText.length, end + 60)
            ).trim();
        }

        return context || item.value;
    };

    const copyResult = async () => {
        if (!automaticMode && !applied) return;

        try {
            await navigator.clipboard.writeText(redactedText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            alert("Unable to copy. Please check clipboard permissions.");
        }
    };

    const downloadResult = async () => {
        if (!automaticMode && !applied) return;

        const selectedDetections = detections
            .filter((item) => activeIds.has(item.id))
            .sort((a, b) => a.start - b.start)
            .map((item) => ({
                id: String(item.id),
                type: item.type,
                value: item.value,
                start: item.start,
                end: item.end,
                confidence: item.confidence || "high",
            }));

        try {
            // Prefer backend-generated redacted document in the original format.
            const { blob, downloadName } = sourceFile
                ? await redactFileDownloadApi({
                    file: sourceFile,
                    items: selectedDetections,
                    filename: fileName || sourceFile.name,
                })
                : await redactDocumentDownloadApi({
                    text: documentText,
                    items: selectedDetections,
                    filename: fileName || "document.txt",
                });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = downloadName || `Privora_Redacted_${fileName.replace(/\.[^/.]+$/, "")}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.warn("Backend redaction download failed, falling back to local download:", err?.message || err);
            const blob = new Blob([redactedText], {
                type: "text/plain;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `Privora_Redacted_${fileName.replace(/\.[^/.]+$/, "")}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2500);
    };
    const applyRedaction = () => {
        if (automaticMode || selectedCount === 0) return;

        setShowRedacted(true);
        setApplied(true);
    };

    const renderHighlightedText = () => {
        if (!documentText) return null;

        const parts = [];
        let currentPosition = 0;

        const sortedDetections = [...detections].sort(
            (a, b) => a.start - b.start
        );

        sortedDetections.forEach((item, index) => {
            if (
                !Number.isInteger(item.start) ||
                !Number.isInteger(item.end) ||
                item.start < currentPosition ||
                item.start < 0 ||
                item.end > documentText.length ||
                item.end <= item.start
            ) {
                return;
            }

            if (item.start > currentPosition) {
                parts.push(
                    <span key={`text-${index}`}>
                        {documentText.slice(currentPosition, item.start)}
                    </span>
                );
            }

            const isSelected = activeIds.has(item.id);

            parts.push(
                <mark
                    key={`mark-${index}`}
                    className={`rounded px-1 ${isSelected
                            ? "bg-red-500/30 text-red-200 ring-1 ring-red-400/30"
                            : "bg-white/10 text-white/70"
                        }`}
                >
                    {documentText.slice(item.start, item.end)}
                </mark>
            );

            currentPosition = item.end;
        });

        if (currentPosition < documentText.length) {
            parts.push(
                <span key="remaining">
                    {documentText.slice(currentPosition)}
                </span>
            );
        }

        return parts;
    };

    const renderPreview = () =>
        showRedacted ? redactedText : renderHighlightedText();

    const totalCategories = Object.keys(categoryCounts).length;

    const formatValue = (value) => {
        if (value.length > 65) {
            return value.slice(0, 62) + "...";
        }

        return value;
    };

    const expandedDetections = expandedCategory
        ? detections.filter((item) => item.type === expandedCategory)
        : [];

    if (!documentText) {
        return (
            <div className="relative min-h-screen bg-[#080808] text-white flex items-center justify-center px-5 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.10),transparent_60%)]" />

                <div className="relative max-w-md w-full border border-[#D4AF37]/20 bg-[#111]/90 rounded-3xl p-9 text-center shadow-2xl">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D4AF37]/10 flex items-center justify-center mb-5">
                        <AlertCircle className="text-[#D4AF37]" size={32} />
                    </div>

                    <h1 className="text-2xl font-bold mb-3">
                        No Document Found
                    </h1>

                    <p className="text-gray-400 text-sm leading-7 mb-7">
                        Please scan a document first to view its privacy analysis.
                    </p>

                    <button
                        onClick={() => navigate("/scanner")}
                        className="w-full rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4C95D] text-black font-bold py-3 hover:brightness-110 transition"
                    >
                        Go to Scanner
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen text-white overflow-hidden bg-[#080808]">
            {/* Background */}
            <div
                className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/result.png')",
                    filter: "brightness(1.2) saturate(1.25) contrast(1.08)",
                    transform: "scale(1.02)",
                }}
            />

            <div
                className="pointer-events-none fixed inset-0"
                style={{
                    background: `
                        radial-gradient(
                            ellipse at center,
                            rgba(8,8,8,0.62) 0%,
                            rgba(8,8,8,0.48) 45%,
                            rgba(8,8,8,0.30) 100%
                        ),
                        linear-gradient(
                            180deg,
                            rgba(8,8,8,0.20) 0%,
                            rgba(8,8,8,0.35) 100%
                        )
                    `,
                }}
            />

            <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">

                {/* Top navigation */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-9">
                    <button
                        onClick={() => navigate("/scanner")}
                        className="flex items-center gap-2 text-gray-300 hover:text-[#FFD76A] transition"
                    >
                        <ArrowLeft size={19} />
                        <span className="text-sm font-medium">Back to Scanner</span>
                    </button>

                    <div className="flex items-center gap-2 text-[#F4C95D]">
                        <ShieldCheck size={23} />
                        <span className="font-bold tracking-[0.18em] text-sm">
                            PRIVORA
                        </span>
                    </div>
                </div>

                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-9"
                >
                    <div className="flex items-center gap-2 text-[#E9BE50] text-xs font-semibold tracking-[0.25em] mb-3">
                        <Sparkles size={15} />
                        PRIVACY INTELLIGENCE REPORT
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                        Your Results,
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#FFF0B3] via-[#E5B83E] to-[#A87513]">
                            Your Control.
                        </span>
                    </h1>

                    <p className="text-gray-300 mt-4 max-w-2xl text-sm sm:text-base leading-7">
                        {automaticMode
                            ? "Privora has automatically redacted the sensitive information detected in your document."
                            : "Review detected sensitive information, choose what to protect, and create a safely redacted document."}
                    </p>
                </motion.div>

                {/* Document information */}
                <div className="flex flex-wrap items-center gap-3 mb-7">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-black/50">
                        <FileText size={17} className="text-[#E9BE50]" />
                        <span className="text-sm text-gray-200 max-w-[230px] truncate">
                            {fileName}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/10">
                        <ScanSearch size={17} className="text-[#E9BE50]" />
                        <span className="text-sm text-[#F5D77F]">
                            {detections.length} detections found
                        </span>
                    </div>

                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-green-400/20 bg-green-400/10">
                        <ShieldCheck size={17} className="text-green-300" />
                        <span className="text-sm text-green-200">
                            {automaticMode ? "Automatically protected" : "Review ready"}
                        </span>
                    </div>
                </div>

                {detectError && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
                        <AlertCircle size={18} className="shrink-0 mt-0.5" />
                        <span>{detectError}</span>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    {[
                        {
                            label: "Total Detections",
                            value: detections.length,
                            icon: ScanSearch,
                            color: "text-[#F4C95D]",
                        },
                        {
                            label: "Categories Found",
                            value: totalCategories,
                            icon: Fingerprint,
                            color: "text-purple-300",
                        },
                        {
                            label: automaticMode
                                ? "Automatically Protected"
                                : "Selected to Protect",
                            value: selectedCount,
                            icon: ShieldCheck,
                            color: "text-green-300",
                        },
                    ].map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="rounded-2xl border border-[#D4AF37]/20 bg-[#0C0B09]/85 backdrop-blur-xl p-5 shadow-xl"
                            >
                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-gray-400 text-sm">{stat.label}</p>
                                    <Icon size={21} className={stat.color} />
                                </div>

                                <p className="text-3xl font-bold text-white">
                                    {stat.value}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>

                {/* No detections */}
                {detections.length === 0 && (
                    <div className="mb-8 rounded-2xl border border-green-400/20 bg-green-400/10 p-6 flex gap-4 items-start">
                        <CheckCircle2 className="text-green-300 shrink-0" size={25} />

                        <div>
                            <h3 className="font-semibold text-green-200">
                                No sensitive information detected
                            </h3>
                            <p className="text-sm text-gray-300 mt-1">
                                The current detection engine did not find any matching
                                sensitive information in this document.
                            </p>
                        </div>
                    </div>
                )}

                {/* Detection overview - confirmation mode only */}
                {!automaticMode && detections.length > 0 && (
                    <section className="mb-9">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                            <div>
                                <h2 className="text-xl font-bold">
                                    Detection Overview
                                </h2>
                                <p className="text-gray-400 text-sm mt-1">
                                    Click a category to view its detected values and locations.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {Object.entries(categoryCounts).map(([type, count]) => {
                                const info = CATEGORY_INFO[type] || {
                                    label: type.replaceAll("_", " "),
                                    icon: ShieldAlert,
                                    color: "text-[#E9BE50]",
                                };

                                const Icon = info.icon;
                                const isExpanded = expandedCategory === type;

                                return (
                                    <button
                                        type="button"
                                        key={type}
                                        onClick={() => toggleCategory(type)}
                                        aria-expanded={isExpanded}
                                        className={`text-left rounded-xl border p-4 transition-all ${isExpanded
                                                ? "border-[#F4C95D] bg-[#D4AF37]/15 shadow-[0_0_20px_rgba(244,201,93,0.12)]"
                                                : "border-white/10 bg-[#10100F]/90 hover:border-[#D4AF37]/40"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <Icon size={19} className={info.color} />
                                            <span className="text-[#F4C95D] font-bold text-lg">
                                                {count}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs sm:text-sm text-gray-300 leading-5">
                                                {info.label}
                                            </p>

                                            {isExpanded ? (
                                                <ChevronUp
                                                    size={15}
                                                    className="text-[#F4C95D] shrink-0"
                                                />
                                            ) : (
                                                <ChevronDown
                                                    size={15}
                                                    className="text-gray-500 shrink-0"
                                                />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Expanded category findings */}
                        <AnimatePresence>
                            {expandedCategory && (
                                <motion.div
                                    key={expandedCategory}
                                    initial={{ opacity: 0, height: 0, y: -8 }}
                                    animate={{ opacity: 1, height: "auto", y: 0 }}
                                    exit={{ opacity: 0, height: 0, y: -8 }}
                                    transition={{ duration: 0.25 }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0C0B09]/95 backdrop-blur-xl p-5 sm:p-6 shadow-xl">
                                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center">
                                                    <ListFilter
                                                        className="text-[#F4C95D]"
                                                        size={20}
                                                    />
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-white">
                                                        {CATEGORY_INFO[expandedCategory]?.label || expandedCategory}
                                                    </h3>

                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {expandedDetections.length} matching finding(s) in this document
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setExpandedCategory(null)}
                                                className="text-xs text-gray-400 hover:text-[#F4C95D] transition"
                                            >
                                                Close list
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {expandedDetections.map((item, index) => (
                                                <div
                                                    key={`${item.id}-${index}`}
                                                    className="rounded-xl border border-white/10 bg-black/40 p-4"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                        <span className="text-xs text-gray-400">
                                                            Finding {index + 1}
                                                        </span>

                                                        <span
                                                            className={`text-[10px] px-2 py-1 rounded-full ${item.confidence === "high"
                                                                    ? "bg-green-400/10 text-green-300"
                                                                    : "bg-yellow-400/10 text-yellow-300"
                                                                }`}
                                                        >
                                                            {item.confidence || "medium"} confidence
                                                        </span>
                                                    </div>

                                                    <div className="rounded-lg border border-[#D4AF37]/20 bg-[#D4AF37]/[0.07] p-3 mb-3">
                                                        <p className="text-[10px] tracking-wider text-[#D9B957] mb-1">
                                                            DETECTED VALUE
                                                        </p>

                                                        <p className="text-sm font-semibold text-[#FFF0B3] break-all">
                                                            {item.value}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-[10px] tracking-wider text-gray-500 mb-2">
                                                            FOUND IN DOCUMENT
                                                        </p>

                                                        <p className="text-xs sm:text-sm text-gray-300 leading-6 break-words">
                                                            {getContext(item)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </section>
                )}

                {/* Main workspace */}
                <div
                    className={`grid grid-cols-1 gap-6 ${automaticMode ? "max-w-5xl mx-auto" : "xl:grid-cols-2"
                        }`}
                >

                    {/* Detection list - confirmation mode only */}
                    {!automaticMode && (
                        <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0C0B09]/95 backdrop-blur-xl overflow-hidden shadow-2xl">
                            <div className="p-5 sm:p-6 border-b border-white/10">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Fingerprint
                                                className="text-[#F4C95D]"
                                                size={21}
                                            />
                                            <h2 className="text-lg font-bold">
                                                Detected Information
                                            </h2>
                                        </div>

                                        <p className="text-gray-400 text-xs mt-2">
                                            Select the individual findings you want to redact.
                                        </p>
                                    </div>

                                    <span className="text-xs px-3 py-1.5 rounded-full bg-[#D4AF37]/10 text-[#F4C95D] border border-[#D4AF37]/20">
                                        {selectedCount} selected
                                    </span>
                                </div>

                                <div className="flex gap-3 mt-5">
                                    <button
                                        onClick={selectAll}
                                        className="text-xs font-semibold text-[#F4C95D] hover:text-white transition"
                                    >
                                        Select All
                                    </button>

                                    <span className="text-gray-700">|</span>

                                    <button
                                        onClick={deselectAll}
                                        className="text-xs font-semibold text-gray-400 hover:text-white transition"
                                    >
                                        Deselect All
                                    </button>
                                </div>
                            </div>

                            <div className="p-4 sm:p-5 max-h-[620px] overflow-y-auto space-y-3">
                                {detections.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">
                                        <ShieldCheck
                                            size={36}
                                            className="mx-auto mb-3 text-green-300"
                                        />
                                        No detections to review.
                                    </div>
                                )}

                                {detections.map((item, index) => {
                                    const info = CATEGORY_INFO[item.type] || {
                                        label: item.type.replaceAll("_", " "),
                                        icon: ShieldAlert,
                                        color: "text-[#E9BE50]",
                                    };

                                    const Icon = info.icon;
                                    const isSelected = activeIds.has(item.id);

                                    return (
                                        <motion.button
                                            type="button"
                                            key={`${item.id}-${index}`}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: Math.min(index * 0.025, 0.3),
                                            }}
                                            onClick={() => toggleDetection(item)}
                                            className={`w-full text-left cursor-pointer rounded-xl border p-4 transition-all ${isSelected
                                                    ? "border-[#D4AF37]/50 bg-[#D4AF37]/[0.07]"
                                                    : "border-white/10 bg-black/30 hover:border-white/20"
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div
                                                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isSelected
                                                            ? "bg-[#D4AF37]/15"
                                                            : "bg-white/5"
                                                        }`}
                                                >
                                                    <Icon size={18} className={info.color} />
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <p className="text-sm font-semibold text-white">
                                                            {info.label}
                                                        </p>

                                                        <span
                                                            className={`text-[10px] px-2 py-1 rounded-full ${item.confidence === "high"
                                                                    ? "bg-green-400/10 text-green-300"
                                                                    : "bg-yellow-400/10 text-yellow-300"
                                                                }`}
                                                        >
                                                            {item.confidence || "medium"} confidence
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-gray-400 mt-2 break-all">
                                                        {formatValue(item.value)}
                                                    </p>
                                                </div>

                                                <div
                                                    className={`w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${isSelected
                                                            ? "bg-[#D4AF37] border-[#D4AF37] text-black"
                                                            : "border-gray-500"
                                                        }`}
                                                >
                                                    {isSelected && (
                                                        <Check size={14} strokeWidth={3} />
                                                    )}
                                                </div>
                                            </div>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            <div className="p-5 border-t border-white/10">
                                <div className="flex items-start gap-2 text-gray-400 text-xs leading-5">
                                    <AlertCircle
                                        size={15}
                                        className="text-[#D4AF37] shrink-0 mt-0.5"
                                    />
                                    Only selected information will be replaced. Unselected
                                    information will remain visible.
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Preview */}
                    <section className="rounded-2xl border border-[#D4AF37]/20 bg-[#0C0B09]/95 backdrop-blur-xl overflow-hidden shadow-2xl">
                        <div className="p-5 sm:p-6 border-b border-white/10">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <FileText
                                            className="text-[#F4C95D]"
                                            size={21}
                                        />
                                        <h2 className="text-lg font-bold">
                                            Document Preview
                                        </h2>
                                    </div>

                                    <p className="text-gray-400 text-xs mt-2">
                                        {automaticMode
                                            ? "Sensitive information has been automatically redacted."
                                            : "Review your document and apply your selected redactions."}
                                    </p>
                                </div>

                                {/* Preview toggle */}
                                {(automaticMode || applied) && (
                                    <button
                                        onClick={() =>
                                            setShowRedacted((previous) => !previous)
                                        }
                                        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F4C95D] text-xs font-semibold hover:bg-[#D4AF37]/20 transition"
                                    >
                                        {showRedacted ? (
                                            <Eye size={15} />
                                        ) : (
                                            <EyeOff size={15} />
                                        )}

                                        {showRedacted
                                            ? "Redacted View"
                                            : "Original View"}
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-[10px] tracking-[0.2em] text-gray-500 font-bold">
                                    {showRedacted
                                        ? "PROTECTED DOCUMENT"
                                        : "ORIGINAL DOCUMENT"}
                                </span>

                                {showRedacted && (
                                    <span className="text-[10px] text-green-300 flex items-center gap-1">
                                        <ShieldCheck size={13} />
                                        Redaction preview
                                    </span>
                                )}
                            </div>

                            <div className="min-h-[380px] max-h-[530px] overflow-y-auto rounded-xl border border-white/10 bg-[#070707] p-4 sm:p-5">
                                <pre className="font-mono text-xs sm:text-sm leading-7 text-gray-300 whitespace-pre-wrap break-words">
                                    {renderPreview()}
                                </pre>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    onClick={copyResult}
                                    disabled={!automaticMode && !applied}
                                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 py-3 text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {copied ? (
                                        <CheckCircle2
                                            size={16}
                                            className="text-green-300"
                                        />
                                    ) : (
                                        <Copy size={16} />
                                    )}

                                    {copied ? "Copied!" : "Copy Result"}
                                </button>

                                <button
                                    onClick={downloadResult}
                                    disabled={!automaticMode && !applied}
                                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#F4C95D] py-3 text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {downloaded ? (
                                        <CheckCircle2 size={16} />
                                    ) : (
                                        <Download size={16} />
                                    )}

                                    {downloaded ? "Downloaded" : "Download"}
                                </button>
                            </div>

                            {/* Apply button - confirmation mode only */}
                            {!automaticMode && (
                                <button
                                    onClick={applyRedaction}
                                    disabled={selectedCount === 0}
                                    className="w-full mt-3 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4C95D] to-[#D4AF37] text-black py-3.5 font-bold text-sm hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ShieldCheck size={18} />
                                    Apply Redaction
                                </button>
                            )}

                            {/* Automatic mode status */}
                            {automaticMode && (
                                <div className="mt-4 rounded-xl border border-green-400/20 bg-green-400/10 p-4 flex items-start gap-3">
                                    <CheckCircle2
                                        size={20}
                                        className="text-green-300 shrink-0"
                                    />

                                    <div>
                                        <p className="text-sm font-semibold text-green-200">
                                            Automatic redaction completed
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-gray-300">
                                            All information detected by Privora has been
                                            selected for redaction. You can now copy or
                                            download the protected text.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {applied && !automaticMode && (
                                <div className="mt-4 rounded-xl border border-green-400/20 bg-green-400/10 p-3 flex items-center gap-2 text-green-300 text-sm">
                                    <CheckCircle2 size={18} />
                                    Redaction preview updated successfully.
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6">
                    <div className="flex items-center gap-2 text-gray-400 text-xs">
                        <LockKeyhole size={15} className="text-[#D4AF37]" />
                        Your selected information is replaced in the exported text.
                    </div>

                    <button
                        onClick={() => navigate("/scanner")}
                        className="flex items-center gap-2 text-[#F4C95D] hover:text-white text-sm font-semibold transition"
                    >
                        <RefreshCw size={15} />
                        Scan Another Document
                    </button>
                </div>

                <p className="text-center text-[10px] text-gray-600 mt-8 tracking-wider">
                    PRIVORA Â· YOUR PRIVACY, YOUR CONTROL
                </p>
            </div>
        </div>
    );
}

export default Results;
