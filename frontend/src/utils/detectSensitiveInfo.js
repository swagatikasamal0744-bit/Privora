import nlp from "compromise";

// ==========================================
// 1. REGEX PATTERNS
// ==========================================

const PATTERNS = {
    // Personal information
    EMAIL: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,

    PHONE: /(?<![A-Za-z0-9])(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/g,

    AADHAAR: /(?<!\d)\d{4}(?:[\s-]?\d{4}){2}(?!\d)/g,

    PAN: /\b[A-Z]{5}\d{4}[A-Z]\b/gi,

    PASSPORT: /\b[A-Z][0-9]{7}\b/gi,

    DRIVING_LICENSE: /\b[A-Z]{2}[- ]?\d{2}[- ]?\d{4}[- ]?\d{7}\b/gi,

    // Financial information
    IFSC: /\b[A-Z]{4}0[A-Z0-9]{6}\b/gi,

    CARD: /(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g,

    UPI: /\b[a-zA-Z0-9._-]{2,}@(ybl|ibl|axl|okaxis|okhdfcbank|oksbi|okicici|paytm|upi|apl|freecharge)\b/gi,

    GSTIN: /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/gi,

    TAN: /\b[A-Z]{4}\d{5}[A-Z]\b/gi,

    // Technical and network information
    IPV4: /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g,

    IPV6: /\b(?:(?:[A-F0-9]{1,4}:){2,7}[A-F0-9]{0,4}|::1|::)\b/gi,

    // Credentials and secrets
    AWS_KEY: /\bAKIA[0-9A-Z]{16}\b/g,

    GITHUB_TOKEN: /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,

    GOOGLE_API_KEY: /\bAIza[0-9A-Za-z_-]{30,}\b/g,

    JWT: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,

    BEARER_TOKEN: /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/gi,

    PRIVATE_KEY: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,

    // Indian vehicle registration numbers
    VEHICLE_REGISTRATION: /\b(?:AN|AP|AR|AS|BR|CH|CG|DD|DL|DN|GA|GJ|HR|HP|JK|JH|KA|KL|LA|LD|MH|ML|MN|MP|MZ|NL|OD|PB|PY|RJ|SK|TN|TS|TR|UK|UP|WB)[ -]?\d{1,2}[ -]?[A-Z]{1,3}[ -]?\d{1,4}\b/gi,

    // URLs containing sensitive query parameters
    SENSITIVE_URL: /\bhttps?:\/\/[^\s<>"']*(?:token|access_token|api_key|apikey|password|secret|auth|session|reset_token|verification_code)=[^&\s<>"']+[^\s<>"']*/gi,

    // GPS coordinates
    GPS_COORDINATES: /(?<![\d.])[-+]?(?:90(?:\.0+)?|[1-8]?\d(?:\.\d+)?),\s*[-+]?(?:180(?:\.0+)?|1[0-7]\d(?:\.\d+)?|[1-9]?\d(?:\.\d+)?)(?![\d.])/g,
};


// ==========================================
// 2. DETECTION PRIORITY
// ==========================================

const PRIORITY = {
    PRIVATE_KEY: 1,
    CARD: 2,
    CVV: 3,
    CARD_EXPIRY: 4,
    JWT: 5,
    GITHUB_TOKEN: 6,
    AWS_KEY: 7,
    GOOGLE_API_KEY: 8,
    BEARER_TOKEN: 9,
    SENSITIVE_URL: 10,
    EMAIL: 11,
    UPI: 12,
    PAN: 13,
    GSTIN: 14,
    TAN: 15,
    PASSPORT: 16,
    IFSC: 17,
    AADHAAR: 18,
    PHONE: 19,
    PASSWORD: 20,
    API_KEY: 21,
    BANK_ACCOUNT: 22,
    DATE_OF_BIRTH: 23,
    ADDRESS: 24,
    DRIVING_LICENSE: 25,
    STUDENT_ID: 26,
    EMPLOYEE_ID: 27,
    MEDICAL_INFO: 28,
    SALARY: 29,
    INSURANCE: 30,
    VEHICLE_REGISTRATION: 31,
    TRANSACTION_ID: 32,
    SOCIAL_MEDIA_ID: 33,
    GPS_COORDINATES: 34,
    IPV4: 35,
    IPV6: 36,
    PERSON: 37,
};


// ==========================================
// 3. CARD VALIDATION
// ==========================================

function isValidCardNumber(value) {
    const digits = value.replace(/\D/g, "");

    if (digits.length < 13 || digits.length > 19) {
        return false;
    }

    let sum = 0;
    let doubleDigit = false;

    for (let i = digits.length - 1; i >= 0; i--) {
        let digit = Number(digits[i]);

        if (doubleDigit) {
            digit *= 2;

            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        doubleDigit = !doubleDigit;
    }

    return sum % 10 === 0;
}


// ==========================================
// 4. MATCH HELPERS
// ==========================================

function addMatches(text, regex, type, results, validator) {
    regex.lastIndex = 0;

    for (const match of text.matchAll(regex)) {
        const value = match[0];

        if (validator && !validator(value)) {
            continue;
        }

        results.push({
            type,
            value,
            start: match.index,
            end: match.index + value.length,
            confidence: "high",
        });
    }
}


function addContextMatches(
    text,
    regex,
    type,
    results,
    confidence = "high"
) {
    regex.lastIndex = 0;

    for (const match of text.matchAll(regex)) {
        const rawValue = match[1];

        if (!rawValue) continue;

        const value = rawValue.trim();

        if (!value) continue;

        const leadingWhitespace =
            rawValue.length - rawValue.trimStart().length;

        const start =
            match.index +
            match[0].indexOf(rawValue) +
            leadingWhitespace;

        const end = start + value.length;

        results.push({
            type,
            value,
            start,
            end,
            confidence,
        });
    }
}


function addPhraseMatches(
    text,
    phrase,
    type,
    results,
    confidence = "medium"
) {
    if (!phrase || phrase.length < 2) return;

    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const regex = new RegExp(
        `(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`,
        "gi"
    );

    for (const match of text.matchAll(regex)) {
        results.push({
            type,
            value: match[0],
            start: match.index,
            end: match.index + match[0].length,
            confidence,
        });
    }
}


// ==========================================
// 5. CARD SECURITY CODE DETECTION
// ==========================================

function detectCardSecurity(text, results) {
    const regex =
        /\b(?:CVV|CVC|CVV2|security\s+code|card\s+verification\s+code)\s*[:#-]\s*(\d{3,4})\b/gi;

    addContextMatches(text, regex, "CVV", results);
}


// ==========================================
// 6. CARD EXPIRY DETECTION
// ==========================================

function detectCardExpiry(text, results) {
    const regex =
        /\b(?:expiry\s+date|expiration\s+date|expiry|expiration|valid\s+thru|exp\.?\s*date)\s*[:#-]\s*((?:0[1-9]|1[0-2])\/(?:\d{2}|\d{4}))\b/gi;

    addContextMatches(text, regex, "CARD_EXPIRY", results);
}


// ==========================================
// 7. PERSON NAME DETECTION
// ==========================================

function detectPeople(text, results) {
    try {
        const people = nlp(text).people().out("array");

        for (const person of people) {
            addPhraseMatches(text, person, "PERSON", results);
        }
    } catch (error) {
        console.warn("Person detection error:", error);
    }
}


// ==========================================
// 8. ADDRESS DETECTION
// ==========================================

function detectAddresses(text, results) {
    const labelled =
        /\b(?:home\s+address|residential\s+address|permanent\s+address|current\s+address|address|residing\s+at)\s*[:#-]\s*/gi;

    for (const match of text.matchAll(labelled)) {
        const start = match.index + match[0].length;

        const remainingText = text.slice(start);

        // Stop at a blank line or an uppercase section heading.
        const boundary =
            /(?:\r?\n\s*\r?\n)|(?:^[A-Z][A-Z0-9 &/()_-]{2,}\s*$)/gm;

        const boundaryMatch = boundary.exec(remainingText);

        const end = boundaryMatch
            ? start + boundaryMatch.index
            : Math.min(start + 250, text.length);

        const rawValue = text.slice(start, end);
        const value = rawValue.trim();

        if (value.length < 5) continue;

        const leadingWhitespace =
            rawValue.length - rawValue.trimStart().length;

        const actualStart = start + leadingWhitespace;

        results.push({
            type: "ADDRESS",
            value,
            start: actualStart,
            end: actualStart + value.length,
            confidence: "high",
        });
    }
}


function detectUnlabelledAddresses(text, results) {
    const addressPattern =
        /\b\d{1,5}\s+[A-Za-z][A-Za-z0-9.'-]*(?:\s+[A-Za-z][A-Za-z0-9.'-]*){0,5}\s+(?:Street|St\.?|Road|Rd\.?|Lane|Ln\.?|Avenue|Ave\.?|Sector|Nagar|Colony|Society|Marg|Boulevard|Blvd\.?|Highway|Hwy\.?|Park|Layout)\b(?:\s*,?\s*[A-Za-z][A-Za-z0-9.'-]*){0,6}/gi;

    for (const match of text.matchAll(addressPattern)) {
        const value = match[0].trim();

        results.push({
            type: "ADDRESS",
            value,
            start: match.index,
            end: match.index + value.length,
            confidence: "medium",
        });
    }
}


// ==========================================
// 9. BANK ACCOUNT DETECTION
// ==========================================

function detectBankAccounts(text, results) {
    const regex =
        /\b(?:bank\s+)?(?:account(?:\s*(?:number|no\.?))?|a\/c(?:\s*(?:number|no\.?))?)\s*[:#-]?\s*((?:\d[ -]?){7,17}\d)\b/gi;

    addContextMatches(text, regex, "BANK_ACCOUNT", results);
}


// ==========================================
// 10. DATE OF BIRTH DETECTION
// ==========================================

function detectDates(text, results) {
    const labelled =
        /\b(?:date\s+of\s+birth|birth\s+date|dob)\s*[:#-]\s*((?:\d{1,2}[/-]){2}\d{2,4}|\d{4}-\d{2}-\d{2})/gi;

    addContextMatches(text, labelled, "DATE_OF_BIRTH", results);

    const unlabelled =
        /\b(?:0?[1-9]|[12]\d|3[01])[/-](?:0?[1-9]|1[0-2])[/-](?:19|20)\d{2}\b|\b(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])\b/g;

    for (const match of text.matchAll(unlabelled)) {
        results.push({
            type: "DATE_OF_BIRTH",
            value: match[0],
            start: match.index,
            end: match.index + match[0].length,
            confidence: "medium",
        });
    }
}


// ==========================================
// 11. IDENTITY NUMBER DETECTION
// ==========================================

function detectIdentityNumbers(text, results) {
    const patterns = [
        {
            regex: /\b(?:driving\s+licen[cs]e(?:\s+number)?|dl\s+number)\s*[:#-]\s*([A-Z0-9 -]{8,20})/gi,
            type: "DRIVING_LICENSE",
        },
        {
            regex: /\b(?:student\s+id|student\s+number|roll\s+number|roll\s+no\.?)\s*[:#-]\s*([A-Z0-9-]{4,20})/gi,
            type: "STUDENT_ID",
        },
        {
            regex: /\b(?:employee\s+id|employee\s+number|staff\s+id|staff\s+number)\s*[:#-]\s*([A-Z0-9-]{4,20})/gi,
            type: "EMPLOYEE_ID",
        },
    ];

    for (const item of patterns) {
        addContextMatches(text, item.regex, item.type, results);
    }

    addMatches(text, /\bSTU[A-Z0-9]{6,}\b/gi, "STUDENT_ID", results);

    addMatches(text, /\bEMP[A-Z0-9]{6,}\b/gi, "EMPLOYEE_ID", results);
}


// ==========================================
// 12. PASSWORD AND SECRET DETECTION
// ==========================================

function detectCredentials(text, results) {
    const password =
        /\b(?:password|passwd|passcode|secret)\s*[:=]\s*["']?([^\s"',;]{4,})/gi;

    const apiKey =
        /\b(?:api[_ -]?key|access[_ -]?key|client[_ -]?secret|secret[_ -]?key)\s*[:=]\s*["']?([A-Za-z0-9_./+=-]{8,})/gi;

    addContextMatches(text, password, "PASSWORD", results);

    addContextMatches(text, apiKey, "API_KEY", results);
}


// ==========================================
// 13. MEDICAL INFORMATION
// ==========================================

function detectMedicalInfo(text, results) {
    const regex =
        /\b(?:medical\s+condition|diagnosis|medical\s+history|health\s+condition|prescribed\s+medication|medication|blood\s+group)\s*[:#-]\s*([^\r\n]{2,150})/gi;

    addContextMatches(text, regex, "MEDICAL_INFO", results);
}


// ==========================================
// 14. SALARY INFORMATION
// ==========================================

function detectSalary(text, results) {
    const regex =
        /\b(?:salary|annual\s+income|monthly\s+income|gross\s+income|CTC|compensation)\s*[:#-]?\s*((?:₹|Rs\.?|INR|\$)?\s*[\d,]+(?:\.\d{1,2})?(?:\s*(?:per\s+month|per\s+annum|\/month|\/year|LPA|lakhs?))?)/gi;

    addContextMatches(text, regex, "SALARY", results);
}


// ==========================================
// 15. INSURANCE INFORMATION
// ==========================================

function detectInsurance(text, results) {
    const regex =
        /\b(?:insurance\s+(?:number|policy|policy\s+number)|policy\s+number|policy\s+id)\s*[:#-]\s*([A-Z0-9-]{5,30})/gi;

    addContextMatches(text, regex, "INSURANCE", results);
}


// ==========================================
// 16. TRANSACTION INFORMATION
// ==========================================

function detectTransactions(text, results) {
    const regex =
        /\b(?:transaction\s*(?:id|number|no\.?)|txn\s*(?:id|number|no\.?)|reference\s*(?:id|number|no\.?)|payment\s*reference)\s*[:#-]\s*([A-Z0-9-]{6,40})/gi;

    addContextMatches(text, regex, "TRANSACTION_ID", results);
}


// ==========================================
// 17. SOCIAL MEDIA INFORMATION
// ==========================================

function detectSocialMedia(text, results) {
    const labelled =
        /\b(?:instagram|facebook|linkedin|twitter|x|snapchat|telegram|social\s+media)\s*(?:username|handle|id|profile)?\s*[:#-]\s*@?([A-Za-z0-9._-]{3,40})/gi;

    addContextMatches(
        text,
        labelled,
        "SOCIAL_MEDIA_ID",
        results,
        "medium"
    );

    const profileUrl =
        /https?:\/\/(?:www\.)?(?:instagram\.com|facebook\.com|linkedin\.com\/in|x\.com|twitter\.com|tiktok\.com)\/[A-Za-z0-9._-]+\/?/gi;

    addMatches(text, profileUrl, "SOCIAL_MEDIA_ID", results);
}


// ==========================================
// 18. TAX INFORMATION
// ==========================================

function detectTaxInformation(text, results) {
    const labelled =
        /\b(?:tax\s+id|taxpayer\s+id|tax\s+identification\s+number|gst\s+number|gstin)\s*[:#-]\s*([A-Z0-9]{8,20})/gi;

    addContextMatches(text, labelled, "GSTIN", results);
}


// ==========================================
// 19. MAIN DETECTION FUNCTION
// ==========================================

export function detectSensitiveInfo(text) {
    if (typeof text !== "string" || !text.trim()) {
        return [];
    }

    const results = [];

    // Personal information
    addMatches(text, PATTERNS.EMAIL, "EMAIL", results);

    addMatches(text, PATTERNS.PHONE, "PHONE", results);

    addMatches(text, PATTERNS.AADHAAR, "AADHAAR", results);

    addMatches(text, PATTERNS.PAN, "PAN", results);

    addMatches(text, PATTERNS.IFSC, "IFSC", results);

    // Card numbers are validated using Luhn algorithm
    addMatches(
        text,
        PATTERNS.CARD,
        "CARD",
        results,
        isValidCardNumber
    );

    addMatches(text, PATTERNS.UPI, "UPI", results);

    addMatches(text, PATTERNS.PASSPORT, "PASSPORT", results);

    addMatches(
        text,
        PATTERNS.DRIVING_LICENSE,
        "DRIVING_LICENSE",
        results
    );


    // Financial and tax information
    addMatches(text, PATTERNS.GSTIN, "GSTIN", results);

    addMatches(text, PATTERNS.TAN, "TAN", results);


    // Credentials
    addMatches(text, PATTERNS.AWS_KEY, "AWS_KEY", results);

    addMatches(text, PATTERNS.GITHUB_TOKEN, "GITHUB_TOKEN", results);

    addMatches(
        text,
        PATTERNS.GOOGLE_API_KEY,
        "GOOGLE_API_KEY",
        results
    );

    addMatches(text, PATTERNS.JWT, "JWT", results);

    addMatches(text, PATTERNS.BEARER_TOKEN, "BEARER_TOKEN", results);

    addMatches(text, PATTERNS.PRIVATE_KEY, "PRIVATE_KEY", results);


    // Network information
    addMatches(text, PATTERNS.IPV4, "IPV4", results);

    addMatches(text, PATTERNS.IPV6, "IPV6", results);


    // Additional privacy categories
    addMatches(
        text,
        PATTERNS.VEHICLE_REGISTRATION,
        "VEHICLE_REGISTRATION",
        results
    );

    addMatches(
        text,
        PATTERNS.SENSITIVE_URL,
        "SENSITIVE_URL",
        results
    );

    addMatches(
        text,
        PATTERNS.GPS_COORDINATES,
        "GPS_COORDINATES",
        results
    );


    // Card security information
    detectCardSecurity(text, results);

    detectCardExpiry(text, results);


    // Context and NLP detection
    detectPeople(text, results);

    detectAddresses(text, results);

    detectUnlabelledAddresses(text, results);

    detectBankAccounts(text, results);

    detectDates(text, results);

    detectIdentityNumbers(text, results);

    detectCredentials(text, results);

    detectMedicalInfo(text, results);

    detectSalary(text, results);

    detectInsurance(text, results);

    detectTransactions(text, results);

    detectSocialMedia(text, results);

    detectTaxInformation(text, results);


    // Sort by position, then longest match, then priority
    results.sort((a, b) => {
        if (a.start !== b.start) {
            return a.start - b.start;
        }

        const lengthDifference =
            (b.end - b.start) - (a.end - a.start);

        if (lengthDifference !== 0) {
            return lengthDifference;
        }

        return (
            (PRIORITY[a.type] || 999) -
            (PRIORITY[b.type] || 999)
        );
    });


    // Remove overlapping detections
    const filtered = [];

    for (const item of results) {
        const overlaps = filtered.some(
            (existing) =>
                item.start < existing.end &&
                item.end > existing.start
        );

        if (!overlaps) {
            filtered.push(item);
        }
    }

    filtered.sort((a, b) => a.start - b.start);


    // Return final detections
    return filtered.map((item, index) => ({
        id: index + 1,
        ...item,
        selected: true,
    }));
}