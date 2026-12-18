// Binary frames use little-endian integers. Offsets index JS UTF-16 code units.
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const roles = ["Whole", "Component", "Entity", "Literal", "Stem", "Lemma", "Alias"];

function parse(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let i = 0;
  const u32 = () => { const v = view.getUint32(i, true); i += 4; return v; };
  const u16 = () => { const v = view.getUint16(i, true); i += 2; return v; };
  const string = () => {
    const n = u32();
    if (n > bytes.length - i) throw new Error("truncated FKW1 string");
    const s = decoder.decode(bytes.subarray(i, i + n));
    i += n;
    return s;
  };
  if (u32() !== 0x31574b46) throw new Error("invalid FKW1 frame");
  const count = u32();
  const tokens = [];
  for (let j = 0; j < count; j++) {
    const start = u32(), end = u32(), pos = u32(), posLen = u16(), flags = u16();
    const role = roles[view.getUint8(i++)];
    if (!role || start > end || !posLen) throw new Error("invalid FKW1 token");
    tokens.push({ start, end, pos, posLen, flags, role, tag: string(), term: string() });
  }
  if (i !== bytes.length) throw new Error("trailing FKW1 data");
  return tokens;
}

const kinds = ["PS", "LC", "OG", "DT", "TI", "QT"];
const graphRoles = ["Primary", "Whole", "Entity", "Unit", "Alias"];
function utf8(text) {
  if (typeof text !== "string") throw new TypeError("expected string");
  return encoder.encode(text);
}

// Numbers are u32 fields. Byte arrays are prefixed with their u32 length.
function packet(mode, fields) {
  const n = fields.reduce((s, x) => s + 4 + (typeof x === "number" ? 0 : x.byteLength), mode ? 1 : 0);
  if (n > 64 * 1024 * 1024) throw new RangeError("input too large");
  const buf = new Uint8Array(n);
  const view = new DataView(buf.buffer);
  let i = 0;
  if (mode) buf[i++] = mode;
  for (const x of fields) {
    const scalar = typeof x === "number";
    const value = scalar ? x : x.byteLength;
    if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) throw new RangeError("invalid u32");
    view.setUint32(i, value, true);
    i += 4;
    if (!scalar) {
      buf.set(x, i);
      i += value;
    }
  }
  return buf;
}

function parseNlp(bytes, magic) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let i = 0;
  const byte = () => view.getUint8(i++);
  const u32 = () => { const v = view.getUint32(i, true); i += 4; return v; };
  const text = (n = u32()) => {
    if (n > bytes.length - i) throw new Error("truncated NLP string");
    const s = decoder.decode(bytes.subarray(i, i + n));
    i += n;
    return s;
  };
  const list = read => {
    const n = u32(), items = [];
    for (let j = 0; j < n; j++) items.push(read());
    return items;
  };
  const span = () => {
    const start = u32(), end = u32();
    return start === 0xffffffff && end === start ? null : { start, end };
  };
  const frame = () => ({
    predicate: text(), predicateSpan: span(), subject: span(), object: span(), recipient: span(),
    negated: !!byte(), conditional: !!byte(), modal: !!byte(), modifier: !!byte(),
    passiveHint: !!byte(), tense: ["unmarked", "past", "future"][byte()],
  });
  if (text(magic.length) !== magic) throw new Error("unexpected NLP frame");
  let result;
  if (magic === "FKG1") {
    result = { docLen: u32(), tokens: list(() => ({
      ...span(), pos: u32(), posLen: u32(), posInc: byte(), role: graphRoles[byte()], term: text(),
    })) };
  } else if (magic === "FKNW1") {
    result = list(() => ({ ...span(), type: kinds[byte()], score: u32() | 0 }));
  } else if (magic === "FKDW1") {
    result = { arcs: list(() => ({ ...span(), head: u32(), label: text() })), frames: list(frame) };
  } else {
    const signals = {
      role_swap: !!byte(), polarity_flip: !!byte(), number_mismatch: !!byte(), entity_mismatch: !!byte(),
    };
    const comparable = !!byte(), left = list(frame), right = list(frame);
    const matches = list(() => {
      const premise = left[u32()], hypothesis = right[u32()];
      if (!premise || !hypothesis) throw new Error("invalid frame index");
      return { premise, hypothesis };
    });
    result = { signals, comparable, matches };
  }
  if (i !== bytes.length) throw new Error("trailing NLP data");
  return result;
}

/** Pass wasm bytes or a WebAssembly.Module. One active analyzer per instance. */
export async function createFastko(wasm) {
  const result = await WebAssembly.instantiate(wasm, {});
  const e = (result.instance ?? result).exports;
  function invoke(name, data) {
    if (typeof e[name] !== "function") throw new Error(name === "init_morph" ? "Compact feature required" : "NLP feature required");
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    if (bytes.length > 64 * 1024 * 1024) throw new RangeError("input too large");
    const p = e.alloc(bytes.length) >>> 0;
    if (!p && bytes.length) throw new RangeError("allocation failed");
    try {
      new Uint8Array(e.memory.buffer, p, bytes.length).set(bytes);
      const status = e[name](p, bytes.length);
      if (status) throw new Error(name + " failed (" + status + ")");
    } finally {
      e.dealloc(p, bytes.length);
    }
  }
  function read(name, data, magic) {
    invoke(name, data);
    try {
      const bytes = new Uint8Array(e.memory.buffer, e.result_ptr() >>> 0, e.result_len() >>> 0);
      return magic ? parseNlp(bytes, magic) : parse(bytes);
    } finally {
      e.free_result();
    }
  }
  return {
    initSearch: (image = new Uint8Array()) => invoke("init_search", image),
    initMorph: image => invoke("init_morph", image),
    analyze: text => read("analyze", utf8(text)),
    initNlp(morph, ner, dep, search = new Uint8Array()) {
      const images = [morph, ner, dep, search].map(x => x instanceof Uint8Array ? x : new Uint8Array(x));
      invoke("init_nlp", packet(0, images));
    },
    graph(text, edits = []) {
      const fields = [utf8(text), edits.length];
      for (const { start, end, term } of edits) {
        if (!Number.isInteger(start) || !Number.isInteger(end)) throw new TypeError("expected integer offsets");
        fields.push(start, end, utf8(term));
      }
      return read("analyze_nlp", packet(1, fields), "FKG1");
    },
    ner: text => read("analyze_nlp", packet(2, [utf8(text)]), "FKNW1"),
    dep: text => read("analyze_nlp", packet(3, [utf8(text)]), "FKDW1"),
    conflict: (premise, hypothesis) => read("analyze_nlp", packet(4, [utf8(premise), utf8(hypothesis)]), "FKCW1"),
    reset: () => e.reset(),
    memoryBytes: () => e.memory.buffer.byteLength,
  };
}
