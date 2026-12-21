
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Folder,
    FileText,
    LockKeyhole,
    Search,
    ChevronDown,
    Eye,
    MoreHorizontal,
    ShieldCheck,
    Upload,
    File,
    FileImage,
    FileSpreadsheet,
    FileType,
    X,
    ArrowRight,
    Shield,
    ScanSearch,
    Fingerprint,
    UserCheck,
    AlertTriangle,
    Info,
} from "lucide-react";

import {
    getVaultUserId,
    getVaultFiles,
    saveVaultFiles,
    deleteVaultFile,
} from "../utils/vaultStorage";

const FILTERS = ["All Files", "PDF", "Documents", "Images", "Spreadsheets"];

function getFileIcon(type) {
    switch (type) {
        case "PDF": return FileType;
        case "Image": return FileImage;
        case "Spreadsheet": return FileSpreadsheet;
        default: return FileText;
    }
}

function getFileColor(type) {
    switch (type) {
        case "PDF": return "#F05252";
        case "Image": return "#A78BFA";
        case "Spreadsheet": return "#22C55E";
        default: return "#60A5FA";
    }
}

export default function Vault() {
    const [documents, setDocuments] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All Files");
    const [filterOpen, setFilterOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [securityOpen, setSecurityOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [storageError, setStorageError] = useState("");

    const fileInputRef = useRef(null);
    const documentsSectionRef = useRef(null);

    const userId = getVaultUserId();

    // Load saved documents belonging to the logged-in user.
    useEffect(() => {
        let active = true;

        async function loadDocuments() {
            try {
                setLoading(true);
                setStorageError("");

                if (!userId) {
                    setDocuments([]);
                    setStorageError("Please log in to access your Vault.");
                    return;
                }

                const savedDocuments = await getVaultFiles(userId);

                if (active) {
                    setDocuments(savedDocuments);
                }
            } catch (error) {
                console.error("Vault loading failed:", error);

                if (active) {
                    setStorageError("Unable to load your Vault files.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadDocuments();

        return () => {
            active = false;
        };
    }, [userId]);

    const filteredDocuments = useMemo(() => {
        return documents.filter((document) => {
            const matchesSearch = document.name
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesFilter =
                filter === "All Files" ||
                (filter === "PDF" && document.type === "PDF") ||
                (filter === "Documents" && document.type === "Document") ||
                (filter === "Images" && document.type === "Image") ||
                (filter === "Spreadsheets" && document.type === "Spreadsheet");

            return matchesSearch && matchesFilter;
        });
    }, [documents, search, filter]);

    // Upload and persist actual file contents.
    const handleUpload = async (event) => {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        try {
            setStorageError("");

            if (!userId) {
                throw new Error("Please log in before uploading files.");
            }

            const newDocuments = files.map((file) => {
                const extension = file.name.split(".").pop().toLowerCase();

                let type = "Document";

                if (extension === "pdf") {
                    type = "PDF";
                } else if (
                    ["png", "jpg", "jpeg", "webp"].includes(extension)
                ) {
                    type = "Image";
                } else if (
                    ["xls", "xlsx", "csv"].includes(extension)
                ) {
                    type = "Spreadsheet";
                }

                return {
                    id: crypto.randomUUID(),
                    name: file.name,
                    type,
                    size: `${(file.size / 1024).toFixed(1)} KB`,
                    modified: "Just now",
                    createdAt: new Date().toISOString(),
                    file,
                };
            });

            await saveVaultFiles(userId, newDocuments);
            window.dispatchEvent(new Event("privora-vault-updated"));

            const savedDocuments = await getVaultFiles(userId);
            setDocuments(savedDocuments);
        } catch (error) {
            console.error("Vault upload failed:", error);
            setStorageError(
                error.message || "Unable to save your files. Please try again."
            );
        } finally {
            event.target.value = "";
        }
    };

    // Delete from persistent storage.
    const handleDelete = async (id) => {
        try {
            setStorageError("");

            await deleteVaultFile(userId, id);
            window.dispatchEvent(new Event("privora-vault-updated"));

            setDocuments((previous) =>
                previous.filter((document) => document.id !== id)
            );

            setSelectedDocument(null);
        } catch (error) {
            console.error("Vault deletion failed:", error);
            setStorageError("Unable to delete this file. Please try again.");
        }
    };

    const scrollToDocuments = () => {
        documentsSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#07090D] text-[#F5F5F5]">

            {/* BACKGROUND */}
            <div
                className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/vault-background.png')",
                    filter: "brightness(1.4) saturate(1.55) contrast(1.12)",
                    transform: "scale(1.02)",
                }}
            />

            <div
                className="pointer-events-none fixed inset-0"
                style={{
                    background: `
                        radial-gradient(
                            ellipse at center,
                            rgba(5, 6, 9, 0.32) 0%,
                            rgba(5, 6, 9, 0.20) 45%,
                            rgba(5, 6, 9, 0.08) 100%
                        ),
                        linear-gradient(
                            180deg,
                            rgba(5, 6, 9, 0.08) 0%,
                            rgba(5, 6, 9, 0.20) 100%
                        )
                    `,
                }}
            />

            <div className="pointer-events-none fixed -left-40 top-[420px] h-80 w-80 rounded-full bg-[#D99A24]/15 blur-[130px]" />
            <div className="pointer-events-none fixed -right-40 top-40 h-96 w-96 rounded-full bg-[#D99A24]/15 blur-[150px]" />

            <div className="relative z-10 mx-auto w-full max-w-[1700px] px-4 pb-10 pt-8 sm:px-6 lg:px-8">

                {/* HERO */}
                <section className="relative flex min-h-[390px] items-center py-12 sm:min-h-[410px]">
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="max-w-2xl"
                    >
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9A441]/40 bg-black/65 px-4 py-2 text-xs font-medium tracking-[0.18em] text-[#F4C66D] backdrop-blur-md">
                            <ShieldCheck size={15} />
                            YOUR PRIVATE DIGITAL ARCHIVE
                        </div>

                        <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Your Documents.
                            <br />
                            Your{" "}
                            <span className="bg-gradient-to-r from-[#FFF0B3] via-[#FFC533] to-[#FF9D22] bg-clip-text text-transparent">
                                Private Space.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-lg text-sm leading-7 text-gray-200 sm:text-base">
                            Store, manage and protect your sensitive documents
                            in one private digital space.
                        </p>

                        <button
                            type="button"
                            onClick={scrollToDocuments}
                            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#FFE08A] via-[#FFC533] to-[#F5A623] px-6 py-3.5 font-semibold text-[#17100A] shadow-[0_0_30px_rgba(255,181,45,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_40px_rgba(255,181,45,0.5)]"
                        >
                            Explore Vault
                            <ArrowRight size={19} />
                        </button>
                    </motion.div>
                </section>

                {/* OVERVIEW CARDS */}
                <section className="grid gap-4 sm:grid-cols-2">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="group relative overflow-hidden rounded-2xl border border-[#C18B32]/50 bg-[#11100D]/90 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:border-[#F5BD4D]/70"
                    >
                        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#D99A24]/15 blur-3xl" />
                        <div className="relative flex items-center gap-5">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/40 bg-[#D9A441]/10 text-[#FFC64D]">
                                <FileText size={31} />
                            </div>
                            <div>
                                <p className="text-3xl font-semibold text-white">
                                    {documents.length.toString().padStart(2, "0")}
                                </p>
                                <p className="mt-1 text-sm text-gray-300">
                                    Stored Documents
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="group relative overflow-hidden rounded-2xl border border-[#C18B32]/50 bg-[#11100D]/90 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:border-[#F5BD4D]/70"
                    >
                        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#D99A24]/15 blur-3xl" />
                        <div className="relative flex items-center gap-5">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/40 bg-[#D9A441]/10 text-[#FFC64D]">
                                <LockKeyhole size={31} />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-white">
                                    Not connected
                                </p>
                                <p className="mt-1 text-sm text-gray-300">
                                    Encryption service status
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* DOCUMENT MANAGEMENT */}
                <section
                    ref={documentsSectionRef}
                    id="vault-documents"
                    className="mt-8 scroll-mt-8 rounded-3xl border border-[#B9822C]/50 bg-[#100F0D]/95 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.5)] backdrop-blur-md sm:p-6 lg:p-7"
                >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9A441]/40 bg-[#D9A441]/10 text-[#FFC64D]">
                                <Folder size={25} />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-white sm:text-2xl">
                                    Your Documents
                                </h2>
                                <p className="mt-1 text-sm text-gray-300">
                                    Manage your document collection
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="flex items-center gap-3 rounded-xl border border-[#6F532B]/70 bg-black/65 px-4 py-3 transition focus-within:border-[#E8B54B] sm:min-w-[260px]">
                                <Search size={18} className="shrink-0 text-[#D9B15F]" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search documents..."
                                    className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-400"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                    >
                                        <X size={16} className="text-gray-300 hover:text-white" />
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setFilterOpen(!filterOpen)}
                                    className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#6F532B]/70 bg-black/65 px-4 py-3 text-sm text-gray-100 transition hover:border-[#E8B54B] sm:min-w-[155px]"
                                >
                                    {filter}
                                    <ChevronDown size={16} />
                                </button>

                                {filterOpen && (
                                    <div className="absolute right-0 top-full z-30 mt-2 w-full overflow-hidden rounded-xl border border-[#8B652E] bg-[#17130D] p-1 shadow-2xl">
                                        {FILTERS.map((item) => (
                                            <button
                                                type="button"
                                                key={item}
                                                onClick={() => {
                                                    setFilter(item);
                                                    setFilterOpen(false);
                                                }}
                                                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${filter === item
                                                    ? "bg-[#D9A441]/15 text-[#FFC64D]"
                                                    : "text-gray-200 hover:bg-white/10"
                                                    }`}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFE08A] to-[#F5A623] px-4 py-3 text-sm font-semibold text-[#17100A] transition hover:-translate-y-0.5 hover:shadow-[0_0_25px_rgba(255,181,45,0.3)]"
                            >
                                <Upload size={17} />
                                Add Files
                            </button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.txt,.doc,.docx,.jpg,.jpeg,.png,.webp,.xls,.xlsx,.csv"
                                onChange={handleUpload}
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* STORAGE ERROR */}
                    {storageError && (
                        <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            {storageError}
                        </div>
                    )}

                    {/* DOCUMENT GRID */}
                    {loading ? (
                        <div className="mt-7 flex min-h-[250px] items-center justify-center text-sm text-[#FFC64D]">
                            Loading your saved documents...
                        </div>
                    ) : filteredDocuments.length > 0 ? (
                        <div className="mt-7 grid gap-4 md:grid-cols-2">
                            {filteredDocuments.map((document, index) => {
                                const Icon = getFileIcon(document.type);
                                const color = getFileColor(document.type);

                                return (
                                    <motion.div
                                        key={document.id}
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="group flex min-w-0 items-center gap-4 rounded-2xl border border-[#6F532B]/60 bg-[#171511]/95 p-4 transition-all duration-300 hover:border-[#E8B54B] hover:bg-[#211A10] hover:shadow-[0_0_25px_rgba(255,181,45,0.12)]"
                                    >
                                        <div
                                            className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg"
                                            style={{
                                                color,
                                                backgroundColor: `${color}18`,
                                                border: `1px solid ${color}55`,
                                            }}
                                        >
                                            <Icon size={26} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-semibold text-white">
                                                {document.name}
                                            </h3>
                                            <p className="mt-1 text-xs text-gray-300">
                                                {document.type} · {document.size}
                                            </p>
                                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#287A42]/50 bg-[#14532D]/30 px-2.5 py-1 text-[11px] font-medium text-green-400">
                                                <ShieldCheck size={12} />
                                                Saved in Vault
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedDocument(document)}
                                                title="View details"
                                                className="rounded-full border border-[#6F532B]/60 p-2.5 text-gray-200 transition hover:border-[#E8B54B] hover:text-[#FFC64D]"
                                            >
                                                <Eye size={17} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(document.id)}
                                                title="Delete document"
                                                className="rounded-full border border-[#6F532B]/60 p-2.5 text-gray-200 transition hover:border-red-400/60 hover:text-red-400"
                                            >
                                                <MoreHorizontal size={17} />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-7 flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#74582F]/60 bg-black/45 px-5 py-10 text-center">
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/40 bg-[#D9A441]/10 text-[#E8B54B]">
                                {search || filter !== "All Files" ? (
                                    <Search size={28} />
                                ) : (
                                    <Folder size={30} />
                                )}
                            </div>
                            <h3 className="text-lg font-semibold text-white">
                                {search || filter !== "All Files"
                                    ? "No matching documents"
                                    : "Your vault is waiting"}
                            </h3>
                            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-300">
                                {search || filter !== "All Files"
                                    ? "Try changing your search or file filter."
                                    : "Add your documents to save them in your personal Vault."}
                            </p>
                            {(search || filter !== "All Files") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setFilter("All Files");
                                    }}
                                    className="mt-5 text-sm font-medium text-[#FFC64D] hover:text-[#FFE6A3]"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    )}
                </section>

                {/* SECURITY BANNER */}
                <section className="relative mt-5 overflow-hidden rounded-2xl border border-[#A7772D]/60 bg-gradient-to-r from-[#21170A]/95 via-[#17130D]/95 to-[#0B0D10]/95 p-5 shadow-[0_10px_40px_rgba(0,0,0,0.4)] sm:p-6">
                    <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-[#E5A72D]/15 blur-3xl" />

                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D9A441]/50 bg-[#D9A441]/10 text-[#FFC64D]">
                                <Shield size={29} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-[#FFC64D]">
                                    Your Privacy Comes First
                                </h3>
                                <p className="mt-1 max-w-xl text-xs leading-5 text-gray-300 sm:text-sm">
                                    Learn how Privora approaches sensitive information,
                                    redaction and document privacy.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSecurityOpen(true)}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#D9A441]/60 bg-[#D9A441]/10 px-4 py-3 text-sm font-semibold text-[#FFD77D] transition hover:border-[#FFC533] hover:bg-[#D9A441]/20 hover:shadow-[0_0_20px_rgba(255,181,45,0.12)] sm:self-center"
                        >
                            Security information
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </section>
            </div>

            {/* DOCUMENT DETAILS MODAL */}
            <AnimatePresence>
                {selectedDocument && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                        onClick={() => setSelectedDocument(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 25, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 15, scale: 0.97 }}
                            onClick={(event) => event.stopPropagation()}
                            className="w-full max-w-md rounded-2xl border border-[#A7772D]/60 bg-[#15120D] p-6 shadow-2xl"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-white">
                                    Document Details
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setSelectedDocument(null)}
                                    className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <div className="mt-6 flex items-center gap-3">
                                <File size={30} className="text-[#FFC64D]" />
                                <div className="min-w-0">
                                    <p className="break-all text-sm font-medium text-white">
                                        {selectedDocument.name}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                        {selectedDocument.type}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 rounded-xl border border-[#6F532B]/50 bg-black/30 p-4 text-sm">
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-gray-400">File size</span>
                                    <span className="text-white">{selectedDocument.size}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-gray-400">Added</span>
                                    <span className="text-white">{selectedDocument.modified}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-gray-400">Storage status</span>
                                    <span className="text-green-400">Saved in Vault</span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleDelete(selectedDocument.id)}
                                className="mt-6 w-full rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                            >
                                Delete from Vault
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* SECURITY INFORMATION MODAL */}
            <AnimatePresence>
                {securityOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSecurityOpen(false)}
                        className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 35, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.96 }}
                            transition={{ duration: 0.25 }}
                            onClick={(event) => event.stopPropagation()}
                            className="relative my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#B9822C]/70 bg-[#100E0A] shadow-[0_25px_100px_rgba(0,0,0,0.8)]"
                        >
                            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#D99A24]/15 blur-[90px]" />

                            <div className="relative border-b border-[#74582F]/40 p-6 sm:p-8">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D9A441]/50 bg-[#D9A441]/10 text-[#FFC64D]">
                                            <ShieldCheck size={30} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold tracking-[0.2em] text-[#D9A441]">
                                                PRIVORA SECURITY
                                            </p>
                                            <h2 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                                                Your Privacy Matters.
                                            </h2>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSecurityOpen(false)}
                                        aria-label="Close security information"
                                        className="rounded-xl border border-[#74582F]/50 p-2 text-gray-400 transition hover:border-[#D9A441] hover:text-white"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <p className="mt-5 text-sm leading-7 text-gray-300">
                                    Privora is designed to help you identify sensitive
                                    information in documents and decide what should be
                                    redacted. Here is what you should know about its
                                    current privacy features.
                                </p>
                            </div>

                            <div className="relative space-y-4 p-6 sm:p-8">

                                {/* DETECTION */}
                                <div className="rounded-2xl border border-[#74582F]/50 bg-[#19150E] p-5">
                                    <div className="flex items-center gap-3">
                                        <ScanSearch className="text-[#FFC64D]" size={23} />
                                        <h3 className="font-semibold text-white">
                                            Sensitive Information Detection
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-gray-300">
                                        Privora can identify potential sensitive information,
                                        including:
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {[
                                            "Email addresses",
                                            "Phone numbers",
                                            "Identity numbers",
                                            "Financial details",
                                            "Addresses",
                                            "Security credentials",
                                            "Personal information",
                                        ].map((item) => (
                                            <span
                                                key={item}
                                                className="rounded-full border border-[#A7772D]/40 bg-[#D9A441]/10 px-3 py-1.5 text-xs text-[#F5D58D]"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                    <p className="mt-3 text-xs leading-5 text-gray-500">
                                        Detection is automated and may occasionally miss
                                        information or flag ordinary text. Always review
                                        the results.
                                    </p>
                                </div>

                                {/* USER CONTROL */}
                                <div className="rounded-2xl border border-[#74582F]/50 bg-[#19150E] p-5">
                                    <div className="flex items-center gap-3">
                                        <UserCheck className="text-[#FFC64D]" size={23} />
                                        <h3 className="font-semibold text-white">
                                            You Stay in Control
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-gray-300">
                                        Privora lets you review detected information and
                                        choose which findings to redact. You can inspect
                                        the original and redacted preview before exporting
                                        your result.
                                    </p>
                                </div>

                                {/* DOCUMENT HANDLING */}
                                <div className="rounded-2xl border border-[#74582F]/50 bg-[#19150E] p-5">
                                    <div className="flex items-center gap-3">
                                        <Fingerprint className="text-[#FFC64D]" size={23} />
                                        <h3 className="font-semibold text-white">
                                            Document Handling
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-gray-300">
                                        Files added to your Vault are saved in persistent
                                        browser storage and associated with your logged-in
                                        account. They remain available after refreshing
                                        or reopening the application in the same browser.
                                        This storage is not currently encrypted by a
                                        connected backend encryption service.
                                    </p>
                                </div>

                                {/* ENCRYPTION STATUS */}
                                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-5">
                                    <div className="flex items-center gap-3">
                                        <AlertTriangle className="text-amber-400" size={23} />
                                        <h3 className="font-semibold text-white">
                                            Encryption & Storage Status
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-gray-300">
                                        The encryption service is currently shown as
                                        not connected. Browser persistence does not
                                        mean that your files are encrypted or stored
                                        securely in the cloud.
                                    </p>
                                </div>

                                {/* REMINDER */}
                                <div className="flex gap-3 rounded-2xl border border-[#287A42]/40 bg-[#14532D]/10 p-4">
                                    <Info className="mt-0.5 shrink-0 text-green-400" size={20} />
                                    <p className="text-xs leading-6 text-gray-300">
                                        <span className="font-semibold text-green-400">
                                            Privacy reminder:{" "}
                                        </span>
                                        Always verify redaction results before sharing
                                        a document. Automated detection is an aid,
                                        not a guarantee that every sensitive detail
                                        has been removed.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSecurityOpen(false)}
                                    className="w-full rounded-xl bg-gradient-to-r from-[#FFE08A] via-[#FFC533] to-[#F5A623] px-5 py-3.5 font-semibold text-[#17100A] shadow-[0_0_25px_rgba(255,181,45,0.2)] transition hover:brightness-110"
                                >
                                    I Understand
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
