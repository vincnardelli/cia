// js-tiktoken 1.0.21 (MIT, https://github.com/dqbd/tiktoken), solo la classe Tiktoken
// della build "lite"; base64-js sostituito da atob. I ranks di o200k_base sono in o200k_base.js.
const base64 = { toByteArray: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) };

function bytePairMerge(piece, ranks) {
  let parts = Array.from({ length: piece.length }, (_, i) => ({ start: i, end: i + 1 }));
  while (parts.length > 1) {
    let minRank = null;
    for (let i = 0; i < parts.length - 1; i++) {
      const slice = piece.slice(parts[i].start, parts[i + 1].end);
      const rank = ranks.get(slice.join(","));
      if (rank == null) continue;
      if (minRank == null || rank < minRank[0]) minRank = [rank, i];
    }
    if (minRank != null) {
      const i = minRank[1];
      parts[i] = { start: parts[i].start, end: parts[i + 1].end };
      parts.splice(i + 1, 1);
    } else break;
  }
  return parts;
}
function bytePairEncode(piece, ranks) {
  if (piece.length === 1) return [ranks.get(piece.join(","))];
  return bytePairMerge(piece, ranks).map((p) => ranks.get(piece.slice(p.start, p.end).join(","))).filter((x) => x != null);
}

export class Tiktoken {
  textEncoder = new TextEncoder();
  textDecoder = new TextDecoder("utf-8");
  rankMap = new Map();
  textMap = new Map();
  constructor(ranks, extendedSpecialTokens) {
    this.patStr = ranks.pat_str;
    const uncompressed = ranks.bpe_ranks.split("\n").filter(Boolean).reduce((memo, x) => {
      const [_, offsetStr, ...tokens] = x.split(" ");
      const offset = Number.parseInt(offsetStr, 10);
      tokens.forEach((token, i) => (memo[token] = offset + i));
      return memo;
    }, {});
    for (const [token, rank] of Object.entries(uncompressed)) {
      const bytes = base64.toByteArray(token);
      this.rankMap.set(bytes.join(","), rank);
      this.textMap.set(rank, bytes);
    }
    this.specialTokens = { ...ranks.special_tokens, ...extendedSpecialTokens };
    this.inverseSpecialTokens = Object.entries(this.specialTokens).reduce((memo, [text, rank]) => {
      memo[rank] = this.textEncoder.encode(text);
      return memo;
    }, {});
  }
  // i token speciali sono trattati come testo normale (qui non servono)
  encode(text) {
    const ret = [];
    for (const match of text.matchAll(new RegExp(this.patStr, "ug"))) {
      const piece = this.textEncoder.encode(match[0]);
      const token = this.rankMap.get(piece.join(","));
      if (token != null) { ret.push(token); continue; }
      ret.push(...bytePairEncode(piece, this.rankMap));
    }
    return ret;
  }
  decode(tokens) {
    const res = [];
    let length = 0;
    for (const token of tokens) {
      const bytes = this.textMap.get(token) ?? this.inverseSpecialTokens[token];
      if (bytes != null) { res.push(bytes); length += bytes.length; }
    }
    const merged = new Uint8Array(length);
    let i = 0;
    for (const bytes of res) { merged.set(bytes, i); i += bytes.length; }
    return this.textDecoder.decode(merged);
  }
}
