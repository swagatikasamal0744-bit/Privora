
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Upload,
    FileText,
    ScanSearch,
    Trash2,
    AlertCircle,
    Sparkles,
    Type,
    ShieldCheck,
    FileUp,
    ArrowRight,
    CheckCircle2,
    LockKeyhole,
    ScanLine,
    Fingerprint,
    Zap,
    File,
    FileSpreadsheet,
    LoaderCircle,
} from "lucide-react";
import { motion } from "framer-motion";

import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth/mammoth.browser";
import { extractDocumentApi } from "../utils/api";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const SUPPORTED_EXTENSIONS = [".txt", ".pdf", ".docx", ".csv"];

function Scanner() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [documentText, setDocumentText] = useState("");
    const [fileName, setFileName] = useState("");
    const [sourceFile, setSourceFile] = useState(null);
    const [error, setError] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const characterCount = documentText.length;
    const wordCount = documentText.trim()
        ? documentText.trim().split(/\s+/).length
        : 0;

    // Extract text from PDF.
    const extractPdfText = async (arrayBuffer) => {
        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer),
        }).promise;

        const pages = [];

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const content = await page.getTextContent();

            const pageText = content.items
                .map((item) => item.str || "")
                .join(" ");

            pages.push(pageText);
        }

        return pages.join("\n\n");
    };

    // Extract text from Word DOCX.
    const extractWordText = async (arrayBuffer) => {
        const result = await mammoth.extractRawText({
            arrayBuffer,
        });

        return result.value || "";
    };

    // Read TXT and CSV files.
    const extractPlainText = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
                resolve(String(reader.result ?? ""));
            };

            reader.onerror = () => {
                reject(new Error("Unable to read this file."));
            };

            reader.readAsText(file);
        });
    };

    // Main file processing function.
    const processFile = async (file) => {
        if (!file) return;

        setError("");

        const extension = file.name
            .substring(file.name.lastIndexOf("."))
            .toLowerCase();

        if (!SUPPORTED_EXTENSIONS.includes(extension)) {
            setError(
                "Unsupported file format. Please upload a PDF, DOCX, TXT or CSV file."
            );
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("File size exceeds 20 MB. Please upload a smaller document.");
            return;
        }

        if (file.size === 0) {
            setError("This file is empty. Please choose another document.");
            return;
        }

        setIsProcessing(true);

        try {
            let extractedText = "";

            // Prefer backend extraction for consistent behavior; fall back to local extraction.
            try {
                const extracted = await extractDocumentApi(file);
                extractedText = extracted?.text || "";
            } catch (apiErr) {
                console.warn("Backend extraction failed, falling back to local extraction:", apiErr?.message || apiErr);

                if (extension === ".txt" || extension === ".csv") {
                    extractedText = await extractPlainText(file);
                } else if (extension === ".pdf") {
                    const arrayBuffer = await file.arrayBuffer();
                    extractedText = await extractPdfText(arrayBuffer);
                } else if (extension === ".docx") {
                    const arrayBuffer = await file.arrayBuffer();
                    extractedText = await extractWordText(arrayBuffer);
                } else {
                    throw apiErr;
                }
            }

            if (!extractedText.trim()) {
                if (extension === ".pdf") {
                    throw new Error(
                        "No readable text was found in this PDF. It may be a scanned document or image-based PDF. OCR support is not available yet."
                    );
                }

                throw new Error(
                    "No readable text was found in this document."
                );
            }

            setDocumentText(extractedText);
            setFileName(file.name);
            setSourceFile(file);
            setError("");
        } catch (err) {
            console.error("File processing error:", err);

            setError(
                err.message ||
                "Unable to process this document. Please try another file."
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileUpload = (event) => {
        processFile(event.target.files?.[0]);
        event.target.value = "";
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);
        processFile(event.dataTransfer.files?.[0]);
    };

    const handleTextChange = (event) => {
        setDocumentText(event.target.value);
        setError("");
        setFileName("");
        setSourceFile(null);
    };

    const handleClear = () => {
        setDocumentText("");
        setFileName("");
        setSourceFile(null);
        setError("");
        setIsProcessing(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };


    const handleScan = () => {
        if (!documentText.trim()) {
            setError("Please enter or upload a document before scanning.");
            return;
        }

        setError("");

        const scanId = crypto.randomUUID();

        navigate("/results", {
            state: {
                scanId,
                documentText,
                fileName: fileName || "Pasted Document.txt",
                sourceFile,
            },
        });
    };


    const particles = [
        { left: "8%", top: "15%", delay: "0s" },
        { left: "22%", top: "38%", delay: "1.2s" },
        { left: "91%", top: "20%", delay: "0.6s" },
        { left: "83%", top: "57%", delay: "1.8s" },
        { left: "12%", top: "76%", delay: "0.9s" },
        { left: "72%", top: "88%", delay: "1.5s" },
        { left: "48%", top: "10%", delay: "2.1s" },
        { left: "58%", top: "66%", delay: "0.4s" },
    ];

    const supportedFormats = [
        { label: "PDF", icon: FileText },
        { label: "DOCX", icon: File },
        { label: "TXT", icon: FileText },
        { label: "CSV", icon: FileSpreadsheet },
    ];

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#080808] text-[#F5F5F5]">

            {/* BACKGROUND */}
            <div
                className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('/images/scanner-background.png')",
                    filter: "brightness(1.4) saturate(1.5) contrast(1.08)",
                    transform: "scale(1.02)",
                }}
            />

            <div
                className="pointer-events-none fixed inset-0"
                style={{
                    background: `
                        radial-gradient(
                            ellipse at center,
                            rgba(8, 8, 8, 0.88) 0%,
                            rgba(8, 8, 8, 0.76) 32%,
                            rgba(8, 8, 8, 0.48) 62%,
                            rgba(8, 8, 8, 0.18) 100%
                        ),
                        linear-gradient(
                            180deg,
                            rgba(8, 8, 8, 0.12) 0%,
                            rgba(8, 8, 8, 0.25) 50%,
                            rgba(8, 8, 8, 0.45) 100%
                        )
                    `,
                }}
            />

            {/* GOLDEN ATMOSPHERE */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-40 top-0 h-[450px] w-[450px] rounded-full bg-[#FFB000]/20 blur-[140px]" />

                <div className="absolute -right-40 top-[25%] h-[500px] w-[500px] rounded-full bg-[#FF8C00]/20 blur-[150px]" />

                <div className="absolute bottom-0 left-[25%] h-80 w-80 rounded-full bg-[#FFD76A]/10 blur-[130px]" />

                {particles.map((particle, index) => (
                    <motion.div
                        key={index}
                        className="absolute h-1 w-1 rounded-full bg-[#FFE29A] shadow-[0_0_15px_#FFB000]"
                        style={{
                            left: particle.left,
                            top: particle.top,
                        }}
                        animate={{
                            opacity: [0.3, 1, 0.4],
                            scale: [0.7, 1.7, 0.7],
                            y: [0, -18, 0],
                        }}
                        transition={{
                            duration: 4 + index % 3,
                            repeat: Infinity,
                            delay: Number(particle.delay.replace("s", "")),
                        }}
                    />
                ))}

                <motion.div
                    className="absolute -left-1/2 top-[28%] h-px w-[200%] bg-gradient-to-r from-transparent via-[#FFD76A]/60 to-transparent"
                    animate={{ x: ["-10%", "10%", "-10%"] }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                />

                <motion.div
                    className="absolute -left-1/2 bottom-[22%] h-px w-[200%] bg-gradient-to-r from-transparent via-[#FFB000]/50 to-transparent"
                    animate={{ x: ["10%", "-10%", "10%"] }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                />
            </div>

            <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10 md:py-10">

                {/* HEADING */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-full border border-[#FFB000]/40 bg-black/65 px-4 py-2 shadow-[0_0_25px_rgba(255,176,0,.12)] backdrop-blur-xl">
                            <ScanSearch className="h-4 w-4 text-[#FFC533]" />
                            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#FFF0B3]">
                                PRIVACY INTELLIGENCE
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-emerald-400">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
                            READY TO SCAN
                        </div>
                    </div>

                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                                Document{" "}
                                <span className="bg-gradient-to-r from-[#FFF0B3] via-[#FFC533] to-[#FF8C00] bg-clip-text text-transparent">
                                    Scanner.
                                </span>
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-neutral-300/90">
                                Bring your document into Privora. Upload PDF, Word,
                                TXT or CSV files, identify sensitive information,
                                review detections and decide exactly what deserves protection.
                            </p>
                        </div>

                        {/* SCANNER ILLUSTRATION */}
                        <motion.div
                            className="relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-[#FFB000]/30 bg-black/65 shadow-[0_0_45px_rgba(255,176,0,.2)] backdrop-blur-xl md:flex"
                            animate={{ rotate: 360 }}
                            transition={{
                                duration: 35,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                        >
                            <div className="absolute inset-3 rounded-full border border-dashed border-[#FFC533]/40" />
                            <div className="absolute inset-7 rounded-full border border-[#FFB000]/30" />
                            <Fingerprint className="h-14 w-14 text-[#FFD76A] drop-shadow-[0_0_18px_rgba(255,176,0,.9)]" />
                            <span className="absolute -right-1 top-7 h-3 w-3 rounded-full bg-[#FFC533] shadow-[0_0_15px_#FFB000]" />
                            <span className="absolute -bottom-1 left-9 h-2 w-2 rounded-full bg-[#FF8C00] shadow-[0_0_12px_#FF8C00]" />
                        </motion.div>
                    </div>
                </motion.section>

                {/* FEATURE CARDS */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-9 grid gap-4 sm:grid-cols-3"
                >
                    {[
                        {
                            icon: FileUp,
                            title: "Multiple Formats",
                            description: "Upload PDF, DOCX, TXT and CSV documents.",
                        },
                        {
                            icon: ScanLine,
                            title: "Smart Detection",
                            description: "Identify personal, financial, identity and security information.",
                        },
                        {
                            icon: ShieldCheck,
                            title: "You Stay in Control",
                            description: "Review detections or use automatic redaction.",
                        },
                    ].map((item) => (
                        <motion.div
                            key={item.title}
                            whileHover={{
                                y: -5,
                                borderColor: "rgba(255,176,0,.5)",
                            }}
                            className="group relative overflow-hidden rounded-2xl border border-[#FFB000]/25 bg-[#100D08]/90 p-5 shadow-[0_10px_35px_rgba(0,0,0,.4)] backdrop-blur-xl"
                        >
                            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#FFB000]/[0.09] blur-2xl transition group-hover:bg-[#FFB000]/20" />

                            <div className="relative z-10 mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFB000]/35 bg-gradient-to-br from-[#FFB000]/25 to-[#FF7A00]/10 shadow-[0_0_18px_rgba(255,176,0,.12)]">
                                <item.icon className="h-5 w-5 text-[#FFD76A]" />
                            </div>

                            <p className="relative z-10 text-sm font-semibold text-white">
                                {item.title}
                            </p>

                            <p className="relative z-10 mt-1.5 text-xs leading-5 text-neutral-400">
                                {item.description}
                            </p>
                        </motion.div>
                    ))}
                </motion.section>

                {/* MAIN SCANNER WORKSPACE */}
                <motion.section
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="relative mt-8 overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-[#090807]/95 shadow-[0_0_60px_rgba(255,176,0,.13)] backdrop-blur-2xl"
                >
                    <div className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFD76A] to-transparent" />

                    <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FFB000]/[0.08] blur-[90px]" />

                    <div className="relative z-10 flex flex-col justify-between gap-4 border-b border-[#D4AF37]/20 px-5 py-6 sm:flex-row sm:items-center sm:px-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#FFB000]/35 bg-gradient-to-br from-[#FFB000]/25 to-[#FF7A00]/10 shadow-[0_0_20px_rgba(255,176,0,.12)]">
                                <FileText className="h-6 w-6 text-[#FFD76A]" />
                            </div>

                            <div>
                                <h2 className="text-base font-semibold">
                                    Scanning Workspace
                                </h2>
                                <p className="mt-1 text-xs text-neutral-400">
                                    Prepare your document for analysis
                                </p>
                            </div>
                        </div>

                        <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-[10px] font-medium text-emerald-400">
                                Workspace ready
                            </span>
                        </div>
                    </div>

                    <div className="relative z-10 p-5 sm:p-8">

                        {/* UPLOAD ZONE */}
                        <div
                            onDragOver={(event) => {
                                event.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget)) {
                                    setIsDragging(false);
                                }
                            }}
                            onDrop={handleDrop}
                            className={`group relative overflow-hidden rounded-2xl border border-dashed p-7 text-center transition-all duration-300 sm:p-10 ${isDragging
                                ? "border-[#FFC533] bg-[#FFB000]/15 shadow-[0_0_35px_rgba(255,176,0,.2)]"
                                : "border-[#D4AF37]/45 bg-gradient-to-br from-[#FFB000]/[0.07] via-black/50 to-[#FF7A00]/[0.05] hover:border-[#FFC533]/70 hover:shadow-[0_0_30px_rgba(255,176,0,.09)]"
                                }`}
                        >
                            <div className="pointer-events-none absolute inset-0 opacity-30">
                                <div className="absolute left-0 top-0 h-20 w-20 border-l border-t border-[#FFC533]/50" />
                                <div className="absolute bottom-0 right-0 h-20 w-20 border-b border-r border-[#FFC533]/50" />
                            </div>

                            <motion.div
                                animate={{ y: [0, -7, 0] }}
                                transition={{
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#FFC533]/45 bg-gradient-to-br from-[#FFC533]/25 via-[#FFB000]/15 to-[#FF7A00]/15 shadow-[0_0_35px_rgba(255,176,0,.2)]"
                            >
                                {isProcessing ? (
                                    <LoaderCircle className="h-8 w-8 animate-spin text-[#FFD76A]" />
                                ) : (
                                    <Upload className="h-8 w-8 text-[#FFD76A] drop-shadow-[0_0_10px_rgba(255,176,0,.7)]" />
                                )}
                            </motion.div>

                            <h3 className="relative z-10 mt-6 text-base font-semibold text-white">
                                {isProcessing
                                    ? "Processing your document..."
                                    : isDragging
                                        ? "Drop your document here"
                                        : "Upload your document"}
                            </h3>

                            <p className="relative z-10 mt-2 text-xs text-neutral-400">
                                {isProcessing
                                    ? "Extracting text. Please wait."
                                    : "Drag and drop your document here, or browse your device."}
                            </p>

                            <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => fileInputRef.current?.click()}
                                className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-xl border border-[#FFC533]/55 bg-gradient-to-r from-[#FFC533]/20 to-[#FF8C00]/15 px-6 py-3 text-xs font-semibold text-[#FFF0B3] shadow-[0_0_20px_rgba(255,176,0,.1)] transition hover:-translate-y-0.5 hover:border-[#FFC533] hover:shadow-[0_0_25px_rgba(255,176,0,.2)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Upload className="h-4 w-4" />
                                Browse Files
                            </button>

                            {/* SUPPORTED FORMATS */}
                            <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-2">
                                {supportedFormats.map((format) => {
                                    const Icon = format.icon;

                                    return (
                                        <div
                                            key={format.label}
                                            className="flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/25 bg-black/50 px-3 py-2"
                                        >
                                            <Icon size={13} className="text-[#FFD76A]" />
                                            <span className="text-[10px] font-semibold tracking-wider text-[#FFF0B3]">
                                                {format.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <p className="relative z-10 mt-3 text-[10px] text-neutral-500">
                                Maximum file size: 20 MB
                            </p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".txt,.pdf,.docx,.csv,text/plain,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                onChange={handleFileUpload}
                                disabled={isProcessing}
                                className="hidden"
                            />
                        </div>

                        {/* SELECTED FILE */}
                        {fileName && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 backdrop-blur-xl"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <FileText className="h-5 w-5 shrink-0 text-emerald-400" />

                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-emerald-300">
                                            {fileName}
                                        </p>
                                        <p className="mt-1 text-[10px] text-neutral-400">
                                            Text extracted and ready to scan
                                        </p>
                                    </div>
                                </div>

                                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                            </motion.div>
                        )}

                        {/* DIVIDER */}
                        <div className="my-8 flex items-center gap-4">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]/30" />

                            <span className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#EAC65F]">
                                <Sparkles className="h-3 w-3" />
                                OR PASTE YOUR TEXT
                            </span>

                            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]/30" />
                        </div>

                        {/* TEXT EDITOR */}
                        <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#080808]/95 shadow-[0_0_30px_rgba(0,0,0,.4)] transition focus-within:border-[#FFC533]/60 focus-within:shadow-[0_0_30px_rgba(255,176,0,.09)]">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/20 bg-gradient-to-r from-[#D4AF37]/[0.08] to-transparent px-4 py-4 sm:px-5">
                                <label
                                    htmlFor="document-input"
                                    className="flex items-center gap-2 text-xs font-semibold text-neutral-200"
                                >
                                    <Type className="h-4 w-4 text-[#FFD76A]" />
                                    Document Content
                                </label>

                                <div className="flex items-center gap-2">
                                    <span className="rounded-md border border-[#D4AF37]/25 bg-black/50 px-2 py-1 text-[9px] tracking-wider text-[#EAC65F]">
                                        EXTRACTED TEXT
                                    </span>

                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        disabled={!documentText && !fileName}
                                        className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] text-neutral-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Clear
                                    </button>
                                </div>
                            </div>

                            <textarea
                                id="document-input"
                                value={documentText}
                                onChange={handleTextChange}
                                placeholder={"Paste your document here...\n\nExample:\nName: Rahul Sharma\nEmail: rahul@gmail.com\nPhone: 9876543210\n\nOr upload a PDF, Word, TXT or CSV file above."}
                                className="min-h-[300px] w-full resize-y bg-transparent p-5 text-sm leading-8 text-neutral-200 outline-none placeholder:text-neutral-600 sm:p-6"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/15 bg-[#D4AF37]/[0.025] px-4 py-3 sm:px-5">
                                <div className="flex items-center gap-4 text-[10px] text-neutral-400">
                                    <span>{characterCount} characters</span>
                                    <span>{wordCount} words</span>
                                </div>

                                <span className="flex items-center gap-2 text-[10px] text-neutral-500">
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${documentText.trim()
                                            ? "bg-emerald-400"
                                            : "bg-neutral-600"
                                            }`}
                                    />
                                    {documentText.trim()
                                        ? "Content added"
                                        : "Waiting for content"}
                                </span>
                            </div>
                        </div>

                        {/* ERROR */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                role="alert"
                                className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-xs leading-6 text-red-400"
                            >
                                <AlertCircle className="mt-1 h-4 w-4 shrink-0" />
                                {error}
                            </motion.div>
                        )}

                        {/* SCAN BUTTON */}
                        <div className="mt-8">
                            <motion.button
                                type="button"
                                disabled={isProcessing}
                                whileHover={{ scale: 1.01, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleScan}
                                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#FFF0B3] via-[#FFC533] to-[#FFB000] px-6 py-4 text-sm font-bold text-[#170E03] shadow-[0_0_30px_rgba(255,176,0,.22)] transition hover:shadow-[0_0_45px_rgba(255,176,0,.35)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                                <ScanSearch className="relative h-5 w-5" />
                                <span className="relative">Scan Document</span>
                                <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1" />
                            </motion.button>

                            <p className="mt-4 flex items-center justify-center gap-2 text-center text-[10px] leading-5 text-neutral-400">
                                <LockKeyhole className="h-3.5 w-3.5 text-[#FFD76A]" />
                                You decide which detected information gets redacted.
                            </p>
                        </div>
                    </div>
                </motion.section>

                {/* BOTTOM NOTE */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="relative mt-6 flex items-start gap-3 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#100D08]/90 p-4 shadow-[0_0_25px_rgba(255,176,0,.06)] backdrop-blur-xl"
                >
                    <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#FFB000]/10 blur-3xl" />

                    <Zap className="relative mt-0.5 h-4 w-4 shrink-0 text-[#FFD76A]" />

                    <p className="relative text-[11px] leading-6 text-neutral-400">
                        <span className="font-semibold text-[#F0CF75]">
                            Your document, your decision.
                        </span>{" "}
                        Privora extracts text from supported documents and scans for
                        potentially sensitive information, including personal details,
                        contact information, financial records, identity numbers and
                        security credentials. Review every finding before choosing
                        what to redact.
                    </p>
                </motion.div>

            </main>
        </div>
    );
}

export default Scanner;
