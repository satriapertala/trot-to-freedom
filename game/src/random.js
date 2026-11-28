// A seeded xorshift so every run can be replayed: ?seed=N in the URL pins the hazard pattern,
// and the screenshot scenes reuse it to stage the same frame every time.
export function createRandom(seed) {
  let s = seed >>> 0 || 1;
  return {
    seed: s,
    next() {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    },
    range(lo, hi) { return lo + this.next() * (hi - lo); },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
  };
}
