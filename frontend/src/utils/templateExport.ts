// src/utils/templateExport.ts
// One row per response, laid out exactly like the 449-column Excel template (+1 "UNMAPPED ANSWERS" column).
import { templateHeaders } from "../config/templateHeaders"; // <- adjust path

export const TEMPLATE_COLUMNS: string[] = (templateHeaders as readonly string[]).filter(
    (h) => h.trim() !== ""
);
export const UNMAPPED_HEADER = "UNMAPPED ANSWERS (not matched to a template column)";
export const ALL_COLUMNS: string[] = [...TEMPLATE_COLUMNS, UNMAPPED_HEADER];
export const displayHeader = (h: string) => h.replace(/[\r\n]+/g, " ").trim();

type AnyObj = Record<string, any>;

// ── text normalisation ────────────────────────────────────────────────
const norm = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const fuzzy = (s: unknown) =>
    norm(s)
        .replace(/\([^)]*\)/g, " ")
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9\[\]]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
/** drops "A11." "b)" "2." "Q1-1 " "1-C5." style prefixes */
const lead = (s: unknown) =>
    norm(s).replace(
        /^(?:q\d+-\d+\s+|\d+-c\d+[.)]\s*|[a-z]?\d{1,2}[a-z]?[.)]\s*|[a-z][.)]\s*|[.)]+\s*)/,
        ""
    );
const stripSuffix = (s: string) => s.replace(/(_\d+|\s?\d+)$/, "").trim();
const keysOf = (t: unknown): string[] =>
    Array.from(new Set([fuzzy(t), fuzzy(lead(t))])).filter(Boolean);

// ── EDIT ME: template column (1-based, as in Excel) -> other question texts the form uses ──
export const COLUMN_ALIASES: Record<number, string[]> = {
    4: ["LOCATION"], // SURVEY LOCATION
    6: ["VEHICLE CHASSIS No. (VIN No.)"],
    7: ["VEHICLE CHASSIS Images"],
    14: ["PROFESSION"], // USER PROFESSION
    16: ["ALTERNATE NUMBER"], // ALTERNATE MOBILE NUMBER
    23: ["Will you recommend your vehicle to your friends / relatives / family members?"],
    28: ["3a. 1st why will you recommend your vehicle?"],
    29: ["3a. 2nd why will you recommend your vehicle?"],
    30: ["3a. 3rd why will you recommend your vehicle?"],
    31: ["3a. 4th why will you recommend your vehicle?"],
    32: ["3a. 5th why will you recommend your vehicle?"],
    38: ["Image upload for 1st issue"], // Upload complaint pictures
    39: ["Image upload for 2nd issue"],
    45: ["Image upload for 3rd issue"],
    46: ["Image upload for 4th issue"], // (5th image has no template column -> UNMAPPED)
    66: ["WHERE DO YOU GET YOUR VEHICLE SERVICED?"],
    68: ["WHAT TIME FREQUENCY DO YOU GET YOUR VEHICLE SERVICED?"],
    69: ["WHAT KMS FREQUENCY DO YOU GET YOUR VEHICLE SERVICED?"],
    75: ["A3a. 1st Which experience do you like the most to recommend Workshop / Dealer?"],
    76: ["A3a. 2nd Which experience do you like the most to recommend Workshop / Dealer?"],
    77: ["A3a. 3rd Which experience do you like the most to recommend Workshop / Dealer?"],
    78: ["A3b. 1st Can you please tell us if there are any expectations or areas of improvement you wish to experience in your workshop visit for Service?"],
    79: ["A3b. 2nd Can you please tell us if there are any expectations or areas of improvement you wish to experience in your workshop visit for Service?"],
    80: ["A3b. 3rd Can you please tell us if there are any expectations or areas of improvement you wish to experience in your workshop visit for Service?"],
    81: ["A4. 1st What are the main reasons for you have not recommend Workshop / Dealer?"],
    82: ["A4. 2nd What are the main reasons for you have not recommend Workshop / Dealer?"],
    83: ["A4. 3rd What are the main reasons for you have not recommend Workshop / Dealer?"],
    88: ["e) Staff behavior"],
    95: ["A7. Currently are you facing any issues / complaints in vehicle?"],
    103: ["B1. 1st. Reason for not choosing the Authorized Service Centers?"],
    104: ["B1. 2nd Reason for not choosing the Authorized Service Centers?"],
    105: ["B1. 3rd Reason for not choosing the Authorized Service Centers?"],
};

// ── rating clusters: several form questions share ONE text; route by VALUE ──
// cat = Yes / May be / No (or Best…), hi = score 9-10, mid = 7-8, lo = 0-6  (1-based columns)
const SCORE_CLUSTERS = [
    { key: "on a scale of 0 to 10 how likely are you to recommend your vehicle", cat: 24, lo: 25, mid: 26, hi: 27 },
    { key: "we have a rating scale from 0 to 10", cat: 71, hi: 72, mid: 73, lo: 74 },
    { key: "overall how satisfied are you with your experience", cat: 99, hi: 100, mid: 101, lo: 102 },
    { key: "how would you rate the quality of authorized service center", cat: 106, hi: 107, mid: 109, lo: 108 },
    { key: "will you recommend tell advise your friends colleague", cat: 429, hi: 430, mid: 431, lo: 432 },
    { key: "how satisfied are you with the availability of tvs genuine spare parts", cat: 433, hi: 434, mid: 435, lo: 436 },
    { key: "how satisfied are you with the quality of tvs genuine spare parts", cat: 437, hi: 438, mid: 439, lo: 440 },
    { key: "how satisfied are you with the value for money of tvs genuine spare parts", cat: 441, hi: 442, mid: 443, lo: 444 },
];

// ── workshop (service) L2 group -> real column ────────────────────────
const WORKSHOP_POSITIVE_L2_TO_COL: Record<string, string> = {
    "Resolution of Problem": "Resolution of Problem is good",
    "Parts availability": "Parts availability & quality",
    "Skilled Manpower": "Skilled Manpower is available in workshop",
    "Washing Quality": "Washing Quality (Applicable only for Asia)",
    "Service Adviser Behavior": "Happy with Service Adviser Behaviour",
    "Cost & Explanation": "Cost & Explanation was good",
    "Warranty Policy": "Warranty Policy is good",
    "Waiting Time": "Waiting Time was adequate",
    "Customer Lounge Amenities": "Satisfied with Customer Lounge Amenities",
    "Operating Hours": "Extension of Operating Hours is very supportive",
    "Workshop Facilities": "Workshop Facilities",
    Location: "Convenience of Location (Capture Remarks)",
};
const WORKSHOP_NEGATIVE_L2_TO_COL: Record<string, string> = {
    "Resolution of Problem": "Complaints not resolved",
    "Parts availability":
        "Parts availability issues Give names of three parts which were not available, with details.",
    "Skilled Manpower": "Improve Skilled Manpower",
    "Washing Quality": "Washing Quality (Applicable only for Asia)46",
    "Service Adviser Behavior": "Service Adviser Behaviour issues",
    "Cost & Explanation": "Not satisfied with Cost & Explanation",
    "Warranty Policy": "Warranty Policy issues",
    "Waiting Time": "Waiting Time is more",
    "Customer Lounge Amenities": "Improve Customer Lounge Amenities",
    "Operating Hours": "Extent the Operating Hours",
    "Workshop Facilities": "Improve Workshop Facilities",
    Location: "Convenience of Location (Capture Remarks)47",
};
const toNormMap = (m: Record<string, string>) =>
    new Map(Object.entries(m).map(([k, v]) => [norm(k), norm(v)]));
const POS_MAP = toNormMap(WORKSHOP_POSITIVE_L2_TO_COL);
const NEG_MAP = toNormMap(WORKSHOP_NEGATIVE_L2_TO_COL);

// ── questions ─────────────────────────────────────────────────────────
const qid = (q: AnyObj): string => q.id ?? q._id;

export function flattenQuestions(form: AnyObj | null | undefined): AnyObj[] {
    const out: AnyObj[] = [];
    const seen = new Set<string>();
    const walk = (q: AnyObj) => {
        if (!q) return;
        const id = qid(q);
        if (id && !seen.has(id)) {
            seen.add(id);
            out.push(q);
        }
        q.followUpQuestions?.forEach(walk);
    };
    form?.sections?.forEach((s: AnyObj) => s.questions?.forEach(walk));
    form?.followUpQuestions?.forEach(walk);
    return out;
}

const typeOf = (q: AnyObj) => String(q.type ?? q.questionType ?? "");
const bucketKind = (q: AnyObj): "pos" | "neg" | null =>
    /TGR/i.test(typeOf(q)) ? "pos" : /TGW/i.test(typeOf(q)) ? "neg" : null;
const isServiceBucket = (q: AnyObj) => /^service/i.test(typeOf(q));
const isHierType = (q: AnyObj) => /hier|custom/i.test(typeOf(q));

// ── hierarchical answers ──────────────────────────────────────────────
const LEVEL_KEYS = ["level1", "level2", "level3", "level4", "level5", "level6"];
const isHier = (v: any) =>
    v && typeof v === "object" && !Array.isArray(v) && LEVEL_KEYS.some((k) => k in v);
const hierEntries = (v: any): AnyObj[] =>
    Array.isArray(v) ? v.filter(isHier) : isHier(v) ? [v] : [];
const levelsOf = (e: AnyObj): string[] => LEVEL_KEYS.map((k) => String(e[k] ?? "").trim());
const deepestAfter = (L: string[], after: number) => {
    for (let j = L.length - 1; j > after; j--) if (L[j]) return L[j];
    return "";
};

export function cellText(v: any): string {
    if (v === null || v === undefined) return "";
    if (typeof v === "string") return v.startsWith("data:") ? "[file]" : v.trim();
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (Array.isArray(v)) return v.map(cellText).filter(Boolean).join(", ");
    if (isHier(v)) return levelsOf(v).filter(Boolean).join(" > ");
    if (typeof v === "object") {
        const u = v.url ?? v.path ?? v.fileName ?? v.filename ?? v.name;
        if (typeof u === "string") return u;
        return Object.values(v).map(cellText).filter(Boolean).join(", ");
    }
    return String(v);
}

// ── plan ──────────────────────────────────────────────────────────────
export interface Built {
    /** per template column: all form questions feeding it (first non-empty answer wins) */
    plan: { header: string; questions: AnyObj[] }[];
    questions: AnyObj[];
    headerIndex: Map<string, number>;
    complaintCols: number[];
    consumed: Set<string>;
    clusters: { def: (typeof SCORE_CLUSTERS)[number]; questions: AnyObj[] }[];
}

export function buildColumnPlan(form: AnyObj | null | undefined): Built {
    const questions = flattenQuestions(form);
    const consumed = new Set<string>();

    // rating clusters
    const clusters = SCORE_CLUSTERS.map((def) => ({ def, questions: [] as AnyObj[] }));
    const clustered = new Set<string>();
    for (const q of questions) {
        if (bucketKind(q)) continue;
        const ks = keysOf(q.text);
        const c = clusters.find((c) => ks.some((k) => k.startsWith(c.def.key)));
        if (c) {
            c.questions.push(q);
            clustered.add(qid(q));
            consumed.add(qid(q));
        }
    }

    // index remaining questions under every key variant
    const byKey = new Map<string, AnyObj[]>();
    for (const q of questions) {
        if (bucketKind(q) || clustered.has(qid(q))) continue;
        for (const k of keysOf(q.text)) {
            const list = byKey.get(k) ?? [];
            if (!list.includes(q)) list.push(q);
            byKey.set(k, list);
        }
    }

    // how many template columns share the same base text (series like "Upload complaint pictures 1,2,3")
    const baseCount = new Map<string, number>();
    const baseOf = (h: string) => fuzzy(stripSuffix(norm(h)));
    TEMPLATE_COLUMNS.forEach((h) => baseCount.set(baseOf(h), (baseCount.get(baseOf(h)) ?? 0) + 1));

    const used = new Map<string, number>();
    const plan = TEMPLATE_COLUMNS.map((header, i) => {
        const aliasKeys = (COLUMN_ALIASES[i + 1] ?? []).flatMap(keysOf);
        const ownKeys = [...keysOf(header), ...keysOf(stripSuffix(norm(header)))];
        const isSeries = (baseCount.get(baseOf(header)) ?? 0) > 1 && aliasKeys.length === 0;

        for (const key of [...aliasKeys, ...ownKeys]) {
            const list = byKey.get(key);
            if (!list || !list.length) continue;
            if (isSeries) {
                // series: one question per column, in form order
                const n = used.get(key) ?? 0;
                if (n < list.length) {
                    used.set(key, n + 1);
                    consumed.add(qid(list[n]));
                    return { header, questions: [list[n]] };
                }
            } else {
                // unique column: every question with that text feeds it (first non-empty answer wins)
                list.forEach((q) => consumed.add(qid(q)));
                return { header, questions: list };
            }
        }
        return { header, questions: [] as AnyObj[] };
    });

    const headerIndex = new Map<string, number>();
    const complaintCols: number[] = [];
    TEMPLATE_COLUMNS.forEach((h, i) => {
        const n = norm(h);
        if (!headerIndex.has(n)) headerIndex.set(n, i);
        if (n.startsWith("complaint group (l2)")) complaintCols.push(i);
    });

    return { plan, questions, headerIndex, complaintCols, consumed, clusters };
}

// ── helpers used while filling a row ──────────────────────────────────
const isPositiveBlock = (idx: number) => idx >= 46 && idx <= 64; // columns 47..65

function placeScore(row: string[], c: (typeof SCORE_CLUSTERS)[number], v: any) {
    let cat = "";
    let num: number | null = null;
    if (isHier(v)) {
        const lv = levelsOf(v);
        cat = lv[0];
        const m = lv[1].match(/\d+/);
        if (m) num = +m[0];
        else if (lv[1]) cat = `${lv[0]} > ${lv[1]}`;
    } else {
        const t = cellText(v);
        if (!t) return;
        const m = t.match(/^\s*(\d{1,2})/); // "6🫤" -> 6
        if (m) num = +m[1];
        else cat = t;
    }
    if (cat && !row[c.cat - 1]) row[c.cat - 1] = cat;
    if (num !== null && num >= 0 && num <= 10) {
        const col = num >= 9 ? c.hi : num >= 7 ? c.mid : c.lo;
        if (!row[col - 1]) row[col - 1] = String(num);
    }
}

/** Place one hierarchy path (level1..level6) into the best matching template column(s). */
function resolvePath(
    lv: string[],
    label: string,
    row: string[],
    headerIndex: Map<string, number>,
    allowPositiveBlock = true
): boolean {
    const L = lv.filter(Boolean);
    if (!L.length) return false;
    let placed = false;
    const put = (idx: number, val: string) => {
        if (!val) return;
        if (!row[idx]) row[idx] = val;
        else if (!row[idx].split(", ").includes(val)) row[idx] += ", " + val; // two answers, one cell: keep both
        placed = true;
    };

    // workshop groups such as "Location"
    const first = norm(L[0]);
    const svcCol = (/complaint/i.test(label) ? NEG_MAP : POS_MAP).get(first) ?? NEG_MAP.get(first) ?? POS_MAP.get(first);
    if (svcCol !== undefined && headerIndex.has(svcCol)) {
        put(headerIndex.get(svcCol)!, deepestAfter(L, 0) || L[0]);
        return placed;
    }

    // "Sub complaint [option]"  e.g.  Head light [DC headlamp]
    for (let i = 0; i < L.length; i++) {
        for (let j = i + 1; j < L.length; j++) {
            const idx = headerIndex.get(norm(`${L[i]} [${L[j]}]`));
            if (idx !== undefined) put(idx, deepestAfter(L, j) || L[j]);
        }
    }
    if (placed) return true;

    // single level == column header
    for (let k = 0; k < L.length; k++) {
        for (const cand of [norm(L[k]), norm(`${L[k]} issues`)]) {
            const idx = headerIndex.get(cand);
            if (idx === undefined) continue;
            if (isPositiveBlock(idx)) {
                if (allowPositiveBlock) put(idx, L[k + 1] ?? "");
            } else {
                put(idx, deepestAfter(L, k) || L[k]);
            }
            break;
        }
    }
    return placed;
}

// ── one response -> row ───────────────────────────────────────────────
export function buildTemplateRow(response: AnyObj, built: Built, includeUnmapped = true): string[] {
    const { plan, questions, headerIndex, complaintCols, consumed, clusters } = built;
    const row: string[] = new Array(TEMPLATE_COLUMNS.length).fill("");
    const answers: AnyObj = response.answers ?? {};
    const unmapped: string[] = [];
    const label = (q: AnyObj) => displayHeader(q.text || String(qid(q)));
    const stale: { q: AnyObj; v: any }[] = [];

    // 1) plain columns (first non-empty answer among the questions bound to the column)
    plan.forEach((p, i) => {
        if (norm(p.header) === "timestamp") {
            const ts = response.timestamp ?? response.createdAt;
            row[i] = ts ? new Date(ts).toLocaleString() : "";
            return;
        }
        for (const q of p.questions) {
            const v = answers[qid(q)];
            if (isHier(v) && !isHierType(q)) {
                stale.push({ q, v }); // bucket-style answer stored under a plain question
                continue;
            }
            const t = cellText(v);
            if (t) {
                row[i] = t;
                break;
            }
        }
    });

    // 2) rating clusters (value decides the column)
    for (const c of clusters) for (const q of c.questions) placeScore(row, c.def, answers[qid(q)]);

    // 3) TGR / TGW bucket questions
    let complaintIdx = 0;
    for (const q of questions) {
        const kind = bucketKind(q);
        if (!kind) continue;
        const service = isServiceBucket(q);
        for (const e of hierEntries(answers[qid(q)])) {
            const lv = levelsOf(e);
            let placed = false;
            if (kind === "pos") {
                const idx = service
                    ? headerIndex.get(POS_MAP.get(norm(lv[0])) ?? "")
                    : headerIndex.get(norm(lv[0]));
                if (idx !== undefined && lv[1]) {
                    row[idx] = lv[1];
                    placed = true;
                }
            } else if (service) {
                const idx = headerIndex.get(NEG_MAP.get(norm(lv[0])) ?? "");
                if (idx !== undefined && lv[1]) {
                    row[idx] = lv[1];
                    placed = true;
                }
            } else {
                if (lv[0] && complaintIdx < complaintCols.length) {
                    row[complaintCols[complaintIdx++]] = lv[0];
                    placed = true;
                }
                if (resolvePath(lv, label(q), row, headerIndex, false)) placed = true;
            }
            if (!placed && resolvePath(lv, label(q), row, headerIndex)) placed = true;
            if (!placed) unmapped.push(`${label(q)} [${typeOf(q)}]: ${lv.filter(Boolean).join(" > ")}`);
        }
    }

    // 4) stale / unbound hierarchical answers -> try the path resolver, else UNMAPPED
    const leftovers: { q: AnyObj; v: any }[] = [...stale];
    for (const q of questions) {
        if (bucketKind(q) || consumed.has(qid(q))) continue;
        const v = answers[qid(q)];
        if (isHier(v) || (Array.isArray(v) && v.some(isHier))) leftovers.push({ q, v });
        else {
            const t = cellText(v);
            if (t) unmapped.push(`${label(q)} [${typeOf(q)}]: ${t}`);
        }
    }
    for (const { q, v } of leftovers) {
        for (const e of hierEntries(v)) {
            const lv = levelsOf(e);
            if (!resolvePath(lv, label(q), row, headerIndex)) {
                unmapped.push(`${label(q)} [${typeOf(q)}]: ${lv.filter(Boolean).join(" > ")}`);
            }
        }
    }

    // 5) answers whose question id is not in the form at all
    const known = new Set(questions.map((q) => String(qid(q))));
    for (const [key, v] of Object.entries(answers)) {
        if (known.has(key)) continue;
        const t = cellText(v);
        if (t) unmapped.push(`[unknown question ${key}]: ${t}`);
    }

    return includeUnmapped ? [...row, unmapped.join(" | ")] : row;
}

export function buildTemplateMatrix(form: AnyObj | null | undefined, responses: AnyObj[]) {
    const built = buildColumnPlan(form);
    return { headers: ALL_COLUMNS, rows: responses.map((r) => buildTemplateRow(r, built)) };
}

/**
 * Builds template rows in chunks to prevent locking up the main thread when processing large datasets.
 * Accepts paginated batches or an async page fetcher.
 */
export async function buildTemplateMatrixChunked(
    form: AnyObj | null | undefined,
    responsesOrFetcher: AnyObj[] | ((page: number) => Promise<{ responses: AnyObj[]; totalPages: number }>),
    chunkSize = 100,
    onProgress?: (loaded: number, total: number) => void
) {
    const built = buildColumnPlan(form);
    const rows: (string | number)[][] = [];

    if (typeof responsesOrFetcher === "function") {
        let currentPage = 1;
        let totalPages = 1;
        let loaded = 0;
        let total = 0;

        do {
            const result = await responsesOrFetcher(currentPage);
            totalPages = result.totalPages || 1;
            const batch = result.responses || [];
            if (!total && result.responses.length) {
                total = totalPages * result.responses.length;
            }
            for (const r of batch) {
                rows.push(buildTemplateRow(r, built));
            }
            loaded += batch.length;
            if (onProgress) onProgress(loaded, total || loaded);
            currentPage++;
            // Yield to browser event loop
            await new Promise((resolve) => setTimeout(resolve, 0));
        } while (currentPage <= totalPages);
    } else {
        const total = responsesOrFetcher.length;
        for (let i = 0; i < total; i += chunkSize) {
            const chunk = responsesOrFetcher.slice(i, i + chunkSize);
            for (const r of chunk) {
                rows.push(buildTemplateRow(r, built));
            }
            if (onProgress) onProgress(Math.min(i + chunkSize, total), total);
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
    }

    return { headers: ALL_COLUMNS, rows };
}

/**
 * Async generator to stream template rows one by one.
 */
export async function* streamTemplateRows(form: AnyObj | null | undefined, responses: AnyObj[]) {
    const built = buildColumnPlan(form);
    for (const r of responses) {
        yield buildTemplateRow(r, built);
    }
}

export function logTemplateMapping(form: AnyObj | null | undefined) {
    const b = buildColumnPlan(form);
    const unmatchedHeaders = b.plan
        .filter((p) => !p.questions.length && norm(p.header) !== "timestamp")
        .map((p) => displayHeader(p.header));
    const unmatchedQuestions = b.questions
        .filter((q) => !bucketKind(q) && !b.consumed.has(qid(q)))
        .map((q) => ({ id: qid(q), type: typeOf(q), text: displayHeader(q.text ?? "") }));
    // eslint-disable-next-line no-console
    console.groupCollapsed(
        `[template] ${b.plan.length - unmatchedHeaders.length}/${b.plan.length} columns have a question`
    );
    console.log("Form questions NOT placed by name (add to COLUMN_ALIASES):");
    console.table(unmatchedQuestions);
    console.log("Template columns with no question:", unmatchedHeaders);
    console.groupEnd();
}