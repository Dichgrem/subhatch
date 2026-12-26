/**
 * subhatch — Country classification for upstream node names.
 * Name-based only; unknown nodes are marked ZZ and never assigned.
 */

import { decodeBase64Utf8, getScheme } from "./shared.js";

const COUNTRY_LABELS = {
	JP: "日本",
	US: "美国",
	SG: "新加坡",
	HK: "香港",
	TW: "台湾",
	MO: "澳门",
	KR: "韩国",
	GB: "英国",
	DE: "德国",
	FR: "法国",
	NL: "荷兰",
	CA: "加拿大",
	AU: "澳大利亚",
	RU: "俄罗斯",
	MY: "马来西亚",
	TH: "泰国",
	VN: "越南",
	ID: "印度尼西亚",
	PH: "菲律宾",
	IN: "印度",
	TR: "土耳其",
	BR: "巴西",
	AR: "阿根廷",
	CH: "瑞士",
	SE: "瑞典",
	NO: "挪威",
	FI: "芬兰",
	DK: "丹麦",
	IT: "意大利",
	ES: "西班牙",
	PL: "波兰",
	IE: "爱尔兰",
	AT: "奥地利",
	BE: "比利时",
	PT: "葡萄牙",
	CZ: "捷克",
	RO: "罗马尼亚",
	UA: "乌克兰",
	IL: "以色列",
	AE: "阿联酋",
	SA: "沙特阿拉伯",
	ZA: "南非",
	MX: "墨西哥",
	NZ: "新西兰",
	CL: "智利",
	CO: "哥伦比亚",
	EG: "埃及",
	NG: "尼日利亚",
	KE: "肯尼亚",
	PK: "巴基斯坦",
	BD: "孟加拉国",
	LK: "斯里兰卡",
	KH: "柬埔寨",
	MM: "缅甸",
	LA: "老挝",
	MN: "蒙古",
	KZ: "哈萨克斯坦",
	QA: "卡塔尔",
	KW: "科威特",
};

export const UNKNOWN_COUNTRY = { code: "ZZ", label: "未识别", flag: "" };
export const UNKNOWN_CODE = "ZZ";

export function flagFor(code) {
	if (!/^[A-Z]{2}$/.test(code || "")) return "";
	return String.fromCodePoint(
		...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
	);
}

export function isKnownCountry(code) {
	return Boolean(code && code !== UNKNOWN_CODE && COUNTRY_LABELS[code]);
}

export function countryInfo(code) {
	if (!code || code === UNKNOWN_CODE) return { ...UNKNOWN_COUNTRY };
	const upper = String(code).toUpperCase();
	if (!COUNTRY_LABELS[upper])
		return { code: upper, label: upper, flag: flagFor(upper) };
	return { code: upper, label: COUNTRY_LABELS[upper], flag: flagFor(upper) };
}

export function countryLabel(code) {
	return countryInfo(code).label;
}

// Alpha-3 codes used by airports. Alpha-2 codes are derived from COUNTRY_LABELS.
const ALPHA3 = {
	JPN: "JP",
	USA: "US",
	SGP: "SG",
	HKG: "HK",
	TWN: "TW",
	MAC: "MO",
	KOR: "KR",
	GBR: "GB",
	DEU: "DE",
	FRA: "FR",
	NLD: "NL",
	CAN: "CA",
	AUS: "AU",
	RUS: "RU",
	MYS: "MY",
	THA: "TH",
	VNM: "VN",
	IDN: "ID",
	PHL: "PH",
	IND: "IN",
	TUR: "TR",
	BRA: "BR",
	ARG: "AR",
	CHE: "CH",
	SWE: "SE",
	NOR: "NO",
	FIN: "FI",
	DNK: "DK",
	ITA: "IT",
	ESP: "ES",
	POL: "PL",
	IRL: "IE",
	AUT: "AT",
	BEL: "BE",
	PRT: "PT",
	CZE: "CZ",
	ROU: "RO",
	UKR: "UA",
	ISR: "IL",
	ARE: "AE",
	SAU: "SA",
	ZAF: "ZA",
	MEX: "MX",
	NZL: "NZ",
	CHL: "CL",
	COL: "CO",
	EGY: "EG",
	NGA: "NG",
	KEN: "KE",
	PAK: "PK",
	BGD: "BD",
	LKA: "LK",
	KHM: "KH",
	MMR: "MM",
	LAO: "LA",
	MNG: "MN",
	KAZ: "KZ",
	QAT: "QA",
	KWT: "KW",
};

const ISO_CODES = {
	...Object.fromEntries(
		Object.keys(COUNTRY_LABELS).map((c) => [c.toLowerCase(), c]),
	),
	...Object.fromEntries(
		Object.entries(ALPHA3).map(([a3, c]) => [a3.toLowerCase(), c]),
	),
	uk: "GB", // common alias; not ISO but ubiquitous in airport names
};

// Common Chinese / English country and city aliases (lower-case).
const ALIASES = {
	日本: "JP",
	东京: "JP",
	東京: "JP",
	大阪: "JP",
	名古屋: "JP",
	埼玉: "JP",
	福冈: "JP",
	北海道: "JP",
	冲绳: "JP",
	琉球: "JP",
	japan: "JP",
	tokyo: "JP",
	osaka: "JP",
	nagoya: "JP",
	fukuoka: "JP",
	sapporo: "JP",
	okinawa: "JP",
	hokkaido: "JP",
	香港: "HK",
	"hong kong": "HK",
	hongkong: "HK",
	台湾: "TW",
	台灣: "TW",
	台北: "TW",
	新北: "TW",
	桃园: "TW",
	高雄: "TW",
	台中: "TW",
	taiwan: "TW",
	taipei: "TW",
	kaohsiung: "TW",
	新加坡: "SG",
	狮城: "SG",
	singapore: "SG",
	澳门: "MO",
	澳門: "MO",
	macau: "MO",
	macao: "MO",
	韩国: "KR",
	韓國: "KR",
	首尔: "KR",
	首爾: "KR",
	korea: "KR",
	"south korea": "KR",
	seoul: "KR",
	美国: "US",
	美國: "US",
	洛杉矶: "US",
	纽约: "US",
	西雅图: "US",
	芝加哥: "US",
	达拉斯: "US",
	硅谷: "US",
	圣何塞: "US",
	凤凰城: "US",
	亚特兰大: "US",
	迈阿密: "US",
	华盛顿: "US",
	波特兰: "US",
	拉斯维加斯: "US",
	圣弗朗西斯科: "US",
	旧金山: "US",
	"united states": "US",
	"united states of america": "US",
	america: "US",
	"los angeles": "US",
	"new york": "US",
	seattle: "US",
	chicago: "US",
	dallas: "US",
	"san jose": "US",
	"silicon valley": "US",
	phoenix: "US",
	atlanta: "US",
	miami: "US",
	washington: "US",
	portland: "US",
	"las vegas": "US",
	"san francisco": "US",
	英国: "GB",
	伦敦: "GB",
	"united kingdom": "GB",
	britain: "GB",
	england: "GB",
	london: "GB",
	德国: "DE",
	德國: "DE",
	法兰克福: "DE",
	柏林: "DE",
	慕尼黑: "DE",
	germany: "DE",
	frankfurt: "DE",
	berlin: "DE",
	munich: "DE",
	法国: "FR",
	法國: "FR",
	巴黎: "FR",
	france: "FR",
	paris: "FR",
	荷兰: "NL",
	荷蘭: "NL",
	阿姆斯特丹: "NL",
	netherlands: "NL",
	amsterdam: "NL",
	加拿大: "CA",
	多伦多: "CA",
	温哥华: "CA",
	canada: "CA",
	toronto: "CA",
	vancouver: "CA",
	澳大利亚: "AU",
	澳洲: "AU",
	悉尼: "AU",
	墨尔本: "AU",
	australia: "AU",
	sydney: "AU",
	melbourne: "AU",
	俄罗斯: "RU",
	俄羅斯: "RU",
	莫斯科: "RU",
	russia: "RU",
	moscow: "RU",
	马来西亚: "MY",
	馬來西亞: "MY",
	malaysia: "MY",
	"kuala lumpur": "MY",
	泰国: "TH",
	泰國: "TH",
	thailand: "TH",
	bangkok: "TH",
	越南: "VN",
	vietnam: "VN",
	"ho chi minh": "VN",
	hanoi: "VN",
	印度尼西亚: "ID",
	indonesia: "ID",
	jakarta: "ID",
	菲律宾: "PH",
	philippines: "PH",
	manila: "PH",
	印度: "IN",
	india: "IN",
	mumbai: "IN",
	土耳其: "TR",
	turkey: "TR",
	istanbul: "TR",
	巴西: "BR",
	brazil: "BR",
	"sao paulo": "BR",
	阿根廷: "AR",
	argentina: "AR",
	瑞士: "CH",
	switzerland: "CH",
	zurich: "CH",
	瑞典: "SE",
	sweden: "SE",
	stockholm: "SE",
	挪威: "NO",
	norway: "NO",
	oslo: "NO",
	芬兰: "FI",
	finland: "FI",
	helsinki: "FI",
	丹麦: "DK",
	denmark: "DK",
	copenhagen: "DK",
	意大利: "IT",
	italy: "IT",
	milan: "IT",
	rome: "IT",
	西班牙: "ES",
	spain: "ES",
	madrid: "ES",
	barcelona: "ES",
	波兰: "PL",
	poland: "PL",
	warsaw: "PL",
	爱尔兰: "IE",
	ireland: "IE",
	dublin: "IE",
	奥地利: "AT",
	austria: "AT",
	vienna: "AT",
	比利时: "BE",
	belgium: "BE",
	brussels: "BE",
	葡萄牙: "PT",
	portugal: "PT",
	lisbon: "PT",
	捷克: "CZ",
	czech: "CZ",
	prague: "CZ",
	罗马尼亚: "RO",
	romania: "RO",
	bucharest: "RO",
	乌克兰: "UA",
	ukraine: "UA",
	kyiv: "UA",
	以色列: "IL",
	israel: "IL",
	"tel aviv": "IL",
	阿联酋: "AE",
	"united arab emirates": "AE",
	dubai: "AE",
	沙特阿拉伯: "SA",
	"saudi arabia": "SA",
	南非: "ZA",
	"south africa": "ZA",
	johannesburg: "ZA",
	墨西哥: "MX",
	mexico: "MX",
	新西兰: "NZ",
	"new zealand": "NZ",
	auckland: "NZ",
	智利: "CL",
	chile: "CL",
	哥伦比亚: "CO",
	colombia: "CO",
	埃及: "EG",
	egypt: "EG",
	cairo: "EG",
	尼日利亚: "NG",
	nigeria: "NG",
	肯尼亚: "KE",
	kenya: "KE",
	巴基斯坦: "PK",
	pakistan: "PK",
	孟加拉国: "BD",
	bangladesh: "BD",
	斯里兰卡: "LK",
	"sri lanka": "LK",
	柬埔寨: "KH",
	cambodia: "KH",
	缅甸: "MM",
	myanmar: "MM",
	老挝: "LA",
	laos: "LA",
	蒙古: "MN",
	mongolia: "MN",
	哈萨克斯坦: "KZ",
	kazakhstan: "KZ",
	卡塔尔: "QA",
	qatar: "QA",
	科威特: "KW",
	kuwait: "KW",
};

const ISO_KEYS = Object.keys(ISO_CODES).sort((a, b) => b.length - a.length);
// Two-letter codes that are also common English words: only accept uppercase
// tokens for these (e.g. "NO" vs "No. 1", "IT" vs "it").
const ISO_STOPWORDS = new Set([
	"no",
	"it",
	"at",
	"be",
	"in",
	"us",
	"is",
	"to",
	"as",
	"on",
	"or",
	"by",
	"do",
	"me",
	"my",
	"am",
	"an",
	"de",
	"fr",
	"sg",
	"pl",
]);
const ISO_RE = new RegExp(
	`(?<![A-Za-z])(${ISO_KEYS.join("|")})(?![A-Za-z])`,
	"gi",
);

const ALIAS_ENTRIES = Object.entries(ALIASES).sort(
	(a, b) => b[0].length - a[0].length,
);
const ASCII_ALIAS_RES = new Map();
for (const [alias] of ALIAS_ENTRIES) {
	if (/^[a-z0-9 ]+$/.test(alias)) {
		const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		ASCII_ALIAS_RES.set(
			alias,
			new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9]|\\d)`, "i"),
		);
	}
}

const PSEUDO_RE =
	/剩余流量|到期|过期|失效|官网|最新网址|流量重置|重置流量|套餐|订阅|客服|公告|通知|expire|remaining|traffic|reset|website/i;

export function isPseudoNodeName(name) {
	return PSEUDO_RE.test(String(name || ""));
}

function extractFlagCode(name) {
	const chars = [...name];
	for (let i = 0; i < chars.length - 1; i++) {
		const a = chars[i].codePointAt(0);
		const b = chars[i + 1].codePointAt(0);
		if (a >= 0x1f1e6 && a <= 0x1f1ff && b >= 0x1f1e6 && b <= 0x1f1ff) {
			return String.fromCharCode(65 + a - 0x1f1e6, 65 + b - 0x1f1e6);
		}
	}
	return "";
}

/** Classify a node display name into an ISO-3166-1 alpha-2 code. */
export function classifyCountry(rawName) {
	const name = String(rawName || "")
		.normalize("NFC")
		.trim();
	if (!name) return { ...UNKNOWN_COUNTRY };

	const flagCode = extractFlagCode(name);
	if (flagCode) {
		if (isKnownCountry(flagCode)) return countryInfo(flagCode);
		// Unknown flag: keep as unknown rather than inventing a label.
		return { ...UNKNOWN_COUNTRY };
	}

	ISO_RE.lastIndex = 0;
	let iso = ISO_RE.exec(name);
	while (iso) {
		const token = iso[1];
		const key = token.toLowerCase();
		const uppercase = token === token.toUpperCase();
		if (!(token.length === 2 && ISO_STOPWORDS.has(key) && !uppercase)) {
			const code = ISO_CODES[key];
			if (code) return countryInfo(code);
		}
		iso = ISO_RE.exec(name);
	}

	const lower = name.toLowerCase();
	for (const [alias, code] of ALIAS_ENTRIES) {
		if (/^[a-z0-9 ]+$/.test(alias)) {
			if (ASCII_ALIAS_RES.get(alias)?.test(lower)) return countryInfo(code);
		} else if (lower.includes(alias)) {
			return countryInfo(code);
		}
	}

	return { ...UNKNOWN_COUNTRY };
}

function safeDecode(s) {
	try {
		return decodeURIComponent(s);
	} catch {
		return s;
	}
}

/** Extract the display name used by exports/protocol parsers. */
export function getNodeDisplayName(uri) {
	const raw = String(uri || "").trim();
	if (!raw) return "";
	const scheme = getScheme(raw);
	if (scheme === "vmess") {
		try {
			const body = raw.slice(8).split("#")[0];
			const cfg = JSON.parse(decodeBase64Utf8(body));
			if (cfg?.ps) return String(cfg.ps).trim();
			if (cfg?.add) return `${cfg.add}:${cfg.port || "?"}`;
		} catch {
			return "";
		}
	}
	const hash = raw.lastIndexOf("#");
	if (hash !== -1) return safeDecode(raw.slice(hash + 1)).trim();
	try {
		const u = new URL(raw);
		return u.port ? `${u.hostname}:${u.port}` : u.hostname;
	} catch {
		return "";
	}
}

/** Full node descriptor used by inventory filters. */
export function analyzeNode(uri) {
	const protocol = getScheme(uri);
	const name = getNodeDisplayName(uri);
	const pseudo = isPseudoNodeName(name);
	const country = pseudo ? { ...UNKNOWN_COUNTRY } : classifyCountry(name);
	return { uri: String(uri || "").trim(), protocol, name, pseudo, country };
}
