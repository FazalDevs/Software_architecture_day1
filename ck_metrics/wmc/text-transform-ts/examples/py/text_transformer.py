# examples/py/text_transformer.py
from typing import List, Dict, Optional

TransformOptions = Dict[str, object]  # simple typing: keys like 'toUpper','removePunctuation'

# ---------------- ANTI-PATTERN ----------------
class BadTextProcessor:
    def process_all(self, lines: Optional[List[str]], opts: Optional[Dict]) -> List[str]:
        out = []
        if not lines:
            return out
        if not opts:
            opts = {}

        for s in lines:
            # trim inline
            if opts.get('trim'):
                s = s.strip()

            # remove punctuation inline
            if opts.get('removePunctuation'):
                import re
                s = re.sub(r'[.,!?;:()"]', '', s)

            # replacements inline
            repl = opts.get('replacements')
            if repl:
                for k, v in repl.items():
                    s = s.replace(k, v)

            # casing choices inline
            if opts.get('toUpper'):
                s = s.upper()
            elif opts.get('toLower'):
                s = s.lower()

            # persistence simulation inline
            try:
                if len(s) == 0 and __import__('random').random() < 0.05:
                    raise Exception('persist fail')
            except Exception:
                pass

            out.append(s)
        return out

# ---------------- REFACTORED ----------------
class TextTransformer:
    def process_all(self, lines: Optional[List[str]], opts: Optional[Dict]) -> List[str]:
        if not lines:
            return []
        opts = opts or {}
        out = []
        for s in lines:
            s = self.maybe_trim(s, opts.get('trim'))
            s = self.maybe_remove_punctuation(s, opts.get('removePunctuation'))
            s = self.apply_replacements(s, opts.get('replacements'))
            s = self.apply_case(s, opts)
            self.persist_safely(s)
            out.append(s)
        return out

    def maybe_trim(self, s: str, do_trim: Optional[bool]) -> str:
        if not do_trim:
            return s
        return s.strip()

    def maybe_remove_punctuation(self, s: str, do_remove: Optional[bool]) -> str:
        if not do_remove:
            return s
        import re
        return re.sub(r'[.,!?;:()"]', '', s)

    def apply_replacements(self, s: str, replacements: Optional[Dict[str, str]]) -> str:
        if not replacements:
            return s
        out = s
        for k, v in replacements.items():
            out = out.replace(k, v)
        return out

    def apply_case(self, s: str, opts: Dict) -> str:
        if opts.get('toUpper'):
            return s.upper()
        if opts.get('toLower'):
            return s.lower()
        return s

    def persist_safely(self, s: str) -> None:
        try:
            # no-op persistence; safe
            pass
        except Exception:
            pass
