// examples/ts/text_transformer.ts
export type TransformOptions = {
  toUpper?: boolean;
  toLower?: boolean;
  replacements?: Record<string, string>; 
  removePunctuation?: boolean;
  trim?: boolean;
};

// ---------------- ANTI-PATTERN ----------------
export class BadTextProcessor {
  // everything inline -> God method
  processAll(lines: string[] | null, opts: TransformOptions | null): string[] {
    const out: string[] = [];
    if (!lines) return out;
    if (!opts) opts = {};

    for (let i = 0; i < lines.length; i++) {
      let s = lines[i];

      // trim inline
      if (opts.trim) {
        s = s.trim();
      }

      // remove punctuation inline
      if (opts.removePunctuation) {
        s = s.replace(/[.,!?;:()"]/g, '');
      }

      // replacements inline (multiple branches)
      if (opts.replacements) {
        for (const k of Object.keys(opts.replacements)) {
          const v = opts.replacements[k];
          // simple global replace
          s = s.split(k).join(v);
        }
      }

      // casing decisions inline
      if (opts.toUpper) s = s.toUpperCase();
      else if (opts.toLower) s = s.toLowerCase();

      // persistence simulation inline (could fail)
      try {
        // pretend to write to disk, sometimes throw
        if (s.length === 0 && Math.random() < 0.05) throw new Error('persist failed');
      } catch (e) {
        // swallow and continue
      }

      out.push(s);
    }

    return out;
  }
}

// ---------------- REFACTORED ----------------
export class TextTransformer {
  processAll(lines: string[] | null, opts: TransformOptions | null): string[] {
    if (!lines || lines.length === 0) return [];
    opts = opts ?? {};
    const out: string[] = [];

    for (const line of lines) {
      let s = line;
      s = this.maybeTrim(s, opts.trim);
      s = this.maybeRemovePunctuation(s, opts.removePunctuation);
      s = this.applyReplacements(s, opts.replacements);
      s = this.applyCase(s, opts);
      this.persistSafely(s); // small single-responsibility method
      out.push(s);
    }

    return out;
  }

  private maybeTrim(s: string, doTrim?: boolean): string {
    if (!doTrim) return s;
    return s.trim();
  }

  private maybeRemovePunctuation(s: string, doRemove?: boolean): string {
    if (!doRemove) return s;
    return s.replace(/[.,!?;:()"]/g, '');
  }

  private applyReplacements(s: string, replacements?: Record<string, string>): string {
    if (!replacements) return s;
    let out = s;
    for (const k of Object.keys(replacements)) {
      out = out.split(k).join(replacements[k]);
    }
    return out;
  }

  private applyCase(s: string, opts: TransformOptions): string {
    if (opts.toUpper) return s.toUpperCase();
    if (opts.toLower) return s.toLowerCase();
    return s;
  }

  private persistSafely(s: string): void {
    try {
      // simulate persistence (no-op)
      if (s.length === 0) {
        // simulate transient problem but we swallow it
      }
    } catch (e) {
      // log and ignore
    }
  }
}
