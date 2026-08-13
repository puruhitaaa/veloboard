/**
 * Deterministic Lexorank fractional indexing implementation in Base36.
 * Formats rank strings with bucket prefix: e.g. "0|h00000:"
 */

const BASE36_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const DEFAULT_BUCKET = "0";
const INITIAL_STEP = 8;
const MIN_CHAR = "0";
const MAX_CHAR = "z";

function charToVal(c?: string): number {
	if (!c) {
		return 0;
	}
	const idx = BASE36_ALPHABET.indexOf(c);
	return idx === -1 ? 0 : idx;
}

function valToChar(v: number): string {
	const clamped = Math.max(0, Math.min(35, Math.floor(v)));
	return BASE36_ALPHABET[clamped] ?? "0";
}

/**
 * Strips bucket and trailing colon to get raw rank string
 */
export function extractRankString(rank: string): {
	bucket: string;
	raw: string;
} {
	const parts = rank.split("|");
	if (parts.length > 1) {
		const bucket = parts[0] || DEFAULT_BUCKET;
		const rest = (parts[1] || "").replace(/:$/, "");
		return { bucket, raw: rest };
	}
	return { bucket: DEFAULT_BUCKET, raw: rank.replace(/:$/, "") };
}

/**
 * Formats a raw rank into a canonical bucketed lexorank
 */
export function formatRank(raw: string, bucket = DEFAULT_BUCKET): string {
	return `${bucket}|${raw}:`;
}

/**
 * Computes a midpoint string lexicographically between `prev` and `next`.
 */
export function calculateMidpoint(prevRaw: string, nextRaw: string): string {
	let i = 0;
	let result = "";

	while (true) {
		const pChar = prevRaw[i] ?? MIN_CHAR;
		const nChar = nextRaw[i] ?? MAX_CHAR;

		const pVal = charToVal(pChar);
		const nVal = charToVal(nChar);

		if (pVal === nVal) {
			result += pChar;
			i++;
			continue;
		}

		if (nVal - pVal > 1) {
			const midVal = Math.floor((pVal + nVal) / 2);
			result += valToChar(midVal);
			break;
		}

		result += pChar;
		i++;
		while (true) {
			const subP = prevRaw[i] ?? MIN_CHAR;
			const subN = MAX_CHAR;
			const subPVal = charToVal(subP);
			const subNVal = charToVal(subN);

			if (subNVal - subPVal > 1) {
				const mid = Math.floor((subPVal + subNVal) / 2);
				result += valToChar(mid);
				return result;
			}
			result += subP;
			i++;
		}
	}

	return result;
}

/**
 * Computes a rank before `nextRaw`
 */
export function calculateBefore(nextRaw: string): string {
	let i = 0;
	let result = "";

	while (i < nextRaw.length) {
		const c = nextRaw[i];
		if (!c) {
			break;
		}
		const val = charToVal(c);
		if (val > 1) {
			const mid = Math.floor(val / 2);
			result += valToChar(mid);
			return result;
		}
		result += MIN_CHAR;
		i++;
	}
	return `${result}i`;
}

/**
 * Computes a rank after `prevRaw`
 */
export function calculateAfter(prevRaw: string): string {
	let i = 0;
	let result = "";

	while (i < prevRaw.length) {
		const c = prevRaw[i];
		if (!c) {
			break;
		}
		const val = charToVal(c);
		if (val < 34) {
			const mid = Math.floor((val + 35) / 2);
			result += prevRaw.slice(0, i) + valToChar(mid);
			return result;
		}
		result += c;
		i++;
	}
	return `${prevRaw}i`;
}

export class LexoRank {
	static initial(index = 0): string {
		const baseIndex = 17 + index * INITIAL_STEP;
		const char = valToChar(baseIndex % 36);
		return formatRank(`${char}00000`);
	}

	static between(prevRank?: string | null, nextRank?: string | null): string {
		if (!(prevRank || nextRank)) {
			return LexoRank.initial(0);
		}

		if (!prevRank && nextRank) {
			const { raw, bucket } = extractRankString(nextRank);
			return formatRank(calculateBefore(raw), bucket);
		}

		if (prevRank && !nextRank) {
			const { raw, bucket } = extractRankString(prevRank);
			return formatRank(calculateAfter(raw), bucket);
		}

		if (prevRank && nextRank) {
			const p = extractRankString(prevRank);
			const n = extractRankString(nextRank);
			if (p.raw >= n.raw) {
				return formatRank(calculateAfter(p.raw), p.bucket);
			}
			const mid = calculateMidpoint(p.raw, n.raw);
			return formatRank(mid, p.bucket);
		}

		return LexoRank.initial(0);
	}
}
