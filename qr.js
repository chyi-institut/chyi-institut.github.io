// Local QR encoder (byte mode, versions 1–26). No network calls.
// Matrix cells are true for a dark module. SVG output includes a quiet zone.
(function (root) {
  const ALIGN = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
  ];

  // [ecc per block, group1 blocks, group1 data codewords, group2 blocks, group2 data codewords]
  const ECC = {
    L: [
      null,
      [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69],
      [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88],
      [24, 5, 98, 1, 99], [28, 1, 107, 5, 108], [30, 5, 120, 1, 121], [28, 3, 113, 4, 114], [28, 3, 107, 5, 108],
      [28, 4, 116, 4, 117], [28, 2, 111, 7, 112], [30, 4, 121, 5, 122], [30, 6, 117, 4, 118], [26, 8, 106, 4, 107],
      [28, 10, 114, 2, 115],
    ],
    M: [
      null,
      [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
      [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
      [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42],
      [28, 7, 45, 3, 46], [28, 10, 46, 1, 47], [26, 9, 43, 4, 44], [26, 3, 44, 11, 45], [26, 3, 41, 13, 42],
      [26, 17, 42, 0, 0], [28, 17, 46, 0, 0], [28, 4, 47, 14, 48], [28, 6, 45, 14, 46], [28, 8, 47, 13, 48],
      [28, 19, 46, 4, 47],
    ],
  };

  const TOTAL = [
    0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655, 733, 815, 901, 991, 1085,
    1156, 1258, 1364, 1474, 1588, 1706,
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initField() {
    let value = 1;
    for (let i = 0; i < 255; i += 1) {
      EXP[i] = value;
      LOG[value] = i;
      value <<= 1;
      if (value & 0x100) value ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  }());

  function mul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  const generators = new Map();
  function generator(length) {
    if (generators.has(length)) return generators.get(length);
    let poly = [1];
    for (let i = 0; i < length; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= mul(poly[j], EXP[i]);
      }
      poly = next;
    }
    generators.set(length, poly);
    return poly;
  }

  function remainder(data, length) {
    const poly = generator(length);
    const result = new Uint8Array(length);
    for (const byte of data) {
      const factor = byte ^ result[0];
      result.copyWithin(0, 1);
      result[length - 1] = 0;
      if (factor === 0) continue;
      for (let i = 0; i < length; i += 1) result[i] ^= mul(poly[i + 1], factor);
    }
    return result;
  }

  function capacity(version, level) {
    const spec = ECC[level][version];
    return spec[1] * spec[2] + spec[3] * spec[4];
  }

  function choose(length) {
    for (const level of ['M', 'L']) {
      for (let version = 1; version <= 26; version += 1) {
        const bits = capacity(version, level) * 8;
        const countBits = version <= 9 ? 8 : 16;
        const room = Math.floor((bits - 4 - countBits) / 8);
        if (room >= length) return { version, level };
      }
    }
    throw new Error('QR payload is too long');
  }

  function pack(bytes, version, level) {
    const dataWords = capacity(version, level);
    const bits = [];
    const push = (value, length) => {
      for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
    };
    push(0b0100, 4);
    push(bytes.length, version <= 9 ? 8 : 16);
    for (const byte of bytes) push(byte, 8);
    const maxBits = dataWords * 8;
    const terminator = Math.min(4, maxBits - bits.length);
    push(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let bit = 0; bit < 8; bit += 1) byte = (byte << 1) | bits[i + bit];
      data.push(byte);
    }
    for (let pad = 0; data.length < dataWords; pad += 1) data.push(pad % 2 === 0 ? 0xec : 0x11);
    return Uint8Array.from(data);
  }

  function interleave(data, version, level) {
    const [eccLen, g1, d1, g2, d2] = ECC[level][version];
    const blocks = [];
    let offset = 0;
    for (let i = 0; i < g1; i += 1) {
      blocks.push(data.subarray(offset, offset + d1));
      offset += d1;
    }
    for (let i = 0; i < g2; i += 1) {
      blocks.push(data.subarray(offset, offset + d2));
      offset += d2;
    }
    const ecc = blocks.map((block) => remainder(block, eccLen));
    const out = [];
    const longest = Math.max(d1, d2);
    for (let i = 0; i < longest; i += 1) {
      for (const block of blocks) if (i < block.length) out.push(block[i]);
    }
    for (let i = 0; i < eccLen; i += 1) {
      for (const block of ecc) out.push(block[i]);
    }
    const expected = TOTAL[version];
    if (out.length !== expected) throw new Error(`QR block length ${out.length} !== ${expected}`);
    return Uint8Array.from(out);
  }

  function formatBits(level, mask) {
    const ec = level === 'L' ? 1 : 0;
    const data = (ec << 3) | mask;
    let rem = data << 10;
    for (let i = 14; i >= 10; i -= 1) {
      if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | (rem & 0x3ff)) ^ 0x5412;
  }

  function versionBits(version) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i -= 1) {
      if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12);
    }
    return (version << 12) | (rem & 0xfff);
  }

  function bit(value, index) {
    return ((value >>> index) & 1) === 1;
  }

  function encodeMatrix(text, options = {}) {
    const bytes = new TextEncoder().encode(text);
    const chosen = choose(bytes.length);
    const version = options.version || chosen.version;
    const level = options.level || chosen.level;
    const codewords = interleave(pack(bytes, version, level), version, level);
    const size = 21 + (version - 1) * 4;
    const matrix = Array.from({ length: size }, () => Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => Array(size).fill(false));

    function reserve(x, y, dark) {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      matrix[y][x] = dark;
      reserved[y][x] = true;
    }

    function finder(ox, oy) {
      for (let y = -1; y <= 7; y += 1) {
        for (let x = -1; x <= 7; x += 1) {
          const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6;
          const dark = inside && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
          reserve(ox + x, oy + y, dark);
        }
      }
    }
    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);

    for (const cy of ALIGN[version - 1]) {
      for (const cx of ALIGN[version - 1]) {
        let blocked = false;
        for (let y = -2; y <= 2 && !blocked; y += 1) {
          for (let x = -2; x <= 2; x += 1) {
            if (cy + y < 0 || cx + x < 0 || cy + y >= size || cx + x >= size || reserved[cy + y][cx + x]) blocked = true;
          }
        }
        if (blocked) continue;
        for (let y = -2; y <= 2; y += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const dark = Math.max(Math.abs(x), Math.abs(y)) !== 1;
            reserve(cx + x, cy + y, dark);
          }
        }
      }
    }

    for (let i = 0; i < size; i += 1) {
      if (!reserved[6][i]) reserve(i, 6, i % 2 === 0);
      if (!reserved[i][6]) reserve(6, i, i % 2 === 0);
    }
    reserve(8, size - 8, true);

    const formatCopies = [[], []];
    for (let i = 0; i < 15; i += 1) {
      let row;
      if (i < 6) row = i;
      else if (i < 8) row = i + 1;
      else row = size - 15 + i;
      formatCopies[0].push([8, row]);
      const col = i < 8 ? size - 1 - i : (i === 8 ? 7 : 14 - i);
      formatCopies[1].push([col, 8]);
    }
    for (const copy of formatCopies) {
      for (const [x, y] of copy) reserved[y][x] = true;
    }

    if (version >= 7) {
      const info = versionBits(version);
      for (let i = 0; i < 18; i += 1) {
        const dark = bit(info, i);
        const x = size - 11 + (i % 3);
        const y = Math.floor(i / 3);
        reserve(x, y, dark);
        reserve(y, x, dark);
      }
    }

    let cursor = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (reserved[y][x]) continue;
          const dark = cursor < codewords.length * 8 && bit(codewords[cursor >>> 3], 7 - (cursor & 7));
          matrix[y][x] = dark;
          cursor += 1;
        }
      }
    }

    function masked(mask) {
      const copy = matrix.map((row) => row.slice());
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          if (reserved[y][x]) continue;
          let flip = false;
          if (mask === 0) flip = (x + y) % 2 === 0;
          else if (mask === 1) flip = y % 2 === 0;
          else if (mask === 2) flip = x % 3 === 0;
          else if (mask === 3) flip = (x + y) % 3 === 0;
          else if (mask === 4) flip = (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
          else if (mask === 5) flip = ((x * y) % 2) + ((x * y) % 3) === 0;
          else if (mask === 6) flip = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
          else flip = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
          if (flip) copy[y][x] = !copy[y][x];
        }
      }
      const info = formatBits(level, mask);
      for (const copySpots of formatCopies) {
        copySpots.forEach(([x, y], index) => {
          copy[y][x] = bit(info, index);
        });
      }
      return copy;
    }

    function penalty(grid) {
      let score = 0;
      const run = (cells) => {
        let count = 1;
        for (let i = 1; i < cells.length; i += 1) {
          if (cells[i] === cells[i - 1]) count += 1;
          else {
            if (count >= 5) score += 3 + count - 5;
            count = 1;
          }
        }
        if (count >= 5) score += 3 + count - 5;
      };
      for (let y = 0; y < size; y += 1) run(grid[y]);
      for (let x = 0; x < size; x += 1) run(grid.map((row) => row[x]));
      for (let y = 0; y < size - 1; y += 1) {
        for (let x = 0; x < size - 1; x += 1) {
          const value = grid[y][x];
          if (value === grid[y][x + 1] && value === grid[y + 1][x] && value === grid[y + 1][x + 1]) score += 3;
        }
      }
      const finder = (line) => {
        const text = line.map((cell) => (cell ? '1' : '0')).join('');
        for (const pattern of ['10111010000', '00001011101']) {
          let from = 0;
          while (from <= text.length - 11) {
            const at = text.indexOf(pattern, from);
            if (at < 0) break;
            score += 40;
            from = at + 1;
          }
        }
      };
      for (let y = 0; y < size; y += 1) finder(grid[y]);
      for (let x = 0; x < size; x += 1) finder(grid.map((row) => row[x]));
      let dark = 0;
      for (const row of grid) for (const cell of row) if (cell) dark += 1;
      const percent = (dark * 100) / (size * size);
      score += Math.floor(Math.abs(percent - 50) / 5) * 10;
      return score;
    }

    if (Number.isInteger(options.mask)) return masked(options.mask);
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask += 1) {
      const grid = masked(mask);
      const score = penalty(grid);
      if (score < bestScore) {
        best = grid;
        bestScore = score;
      }
    }
    return best;
  }

  function svg(text) {
    const grid = encodeMatrix(text);
    const quiet = 4;
    const module = 8;
    const dim = (grid.length + quiet * 2) * module;
    let path = '';
    for (let y = 0; y < grid.length; y += 1) {
      for (let x = 0; x < grid.length; x += 1) {
        if (!grid[y][x]) continue;
        const px = (x + quiet) * module;
        const py = (y + quiet) * module;
        path += `M${px} ${py}h${module}v${module}h-${module}z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${path}"/></svg>`;
  }

  const api = { matrix: encodeMatrix, svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CHYI_QR = api;
}(typeof globalThis !== 'undefined' ? globalThis : window));
