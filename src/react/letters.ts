/**
 * TanStack needs the Shift flag to agree with the letter, so `user.keyboard('G')`, synthetic events and Caps Lock
 * (key `G`, no Shift) match nothing. A lone letter is therefore registered under every Shift state it may arrive in,
 * and `matchesTyped` then checks the case of what was actually typed. Cost: a sequence with k uppercase letters
 * registers 2^k variants.
 */

/** parseKeys writes `g` as `G` and `G` as `Shift+G`; a letter with another modifier is none of our business. */
const LONE_LETTER = /^(Shift\+)?([A-Z])$/;

/** More keys than any sequence needs, so the typed list stays small. */
export const TYPED_KEYS_MAX = 8;

/** Keys that are only a modifier state; TanStack ignores them inside a sequence, so they are not "typed". */
const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'AltGraph'];

export const isTypedKey = (key: string): boolean => !MODIFIER_KEYS.includes(key);

export interface Variants {
  /** The hotkeys to register: a chord, or a sequence of chords. */
  hotkeys: (string | string[])[];
  /** Whether the keys just typed (oldest first) have the case the author wrote. */
  matchesTyped: (typed: readonly string[]) => boolean;
  /**
   * Whether the last typed keys are the start or the middle of this sequence (never its end). With `exactCase` false
   * the case of lone letters is ignored, which is how TanStack counts them.
   */
  inProgress: (typed: readonly string[], exactCase: boolean) => boolean;
}

/** The `event.key` a chord arrives as: its last part, with Space written as the character. */
const typedKeyOf = (chord: string): string => {
  const key = chord.endsWith('+') ? '+' : chord.slice(chord.lastIndexOf('+') + 1);
  return key === 'Space' ? ' ' : key;
};

export function letterVariants(chords: readonly string[]): Variants {
  const expected = chords.map((c) => {
    const m = LONE_LETTER.exec(c);
    if (!m) return undefined;
    return m[1] ? m[2]! : m[2]!.toLowerCase();
  });
  const options = chords.map((c, i) => {
    if (expected[i] === undefined) return [c];
    const letter = c.slice(-1);
    // An uppercase letter arrives with Shift (a keyboard) or without (Caps Lock, user-event); a lowercase one without.
    return expected[i] === letter ? [letter, `Shift+${letter}`] : [letter];
  });
  // A chord without a lone letter has no case to check, but it still has to be the key that was typed: `] u` must not
  // count any key as its `]`.
  const named = chords.map(typedKeyOf);
  const sameKey = (step: number, key: string, exactCase: boolean) => {
    const letter = expected[step];
    if (letter !== undefined && exactCase) return key === letter;
    return key.toLowerCase() === (letter ?? named[step]!).toLowerCase();
  };
  const sequences = options.reduce<string[][]>(
    (acc, step) => acc.flatMap((head) => step.map((chord) => [...head, chord])),
    [[]],
  );
  return {
    hotkeys: sequences.map((s) => (s.length === 1 ? s[0]! : s)),
    matchesTyped: (typed) => {
      const tail = typed.slice(-chords.length);
      return (
        tail.length === chords.length && expected.every((e, i) => e === undefined || tail[i] === e)
      );
    },
    inProgress: (typed, exactCase) =>
      Array.from({ length: chords.length - 1 }, (_, i) => i + 1).some((done) => {
        const tail = typed.slice(-done);
        return tail.length === done && tail.every((key, i) => sameKey(i, key, exactCase));
      }),
  };
}
