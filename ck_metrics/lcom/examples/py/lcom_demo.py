# examples/py/lcom_demo.py
# Run: python3 examples/py/lcom_demo.py

import inspect
import re
from collections import defaultdict

def get_methods_and_fields(obj):
    cls = obj.__class__
    methods = [m for m, func in inspect.getmembers(cls, predicate=inspect.isfunction) if m != '__init__']
    result = {}
    for m in methods:
        src = inspect.getsource(getattr(cls, m))
        fields = set(re.findall(r'\bself\.([A-Za-z0-9_]+)', src))
        result[m] = fields
    return result

def lcom4_for_instance(obj):
    mf = get_methods_and_fields(obj)
    methods = list(mf.keys())
    adj = {m: set() for m in methods}
    for i in range(len(methods)):
        for j in range(i+1, len(methods)):
            mi, mj = methods[i], methods[j]
            if mf[mi].intersection(mf[mj]):
                adj[mi].add(mj); adj[mj].add(mi)
    # count connected components
    seen = set()
    components = 0
    for m in methods:
        if m in seen: continue
        components += 1
        stack = [m]
        while stack:
            cur = stack.pop()
            if cur in seen: continue
            seen.add(cur)
            for nb in adj[cur]:
                if nb not in seen:
                    stack.append(nb)
    return components, mf

# ---------- Poor: combined responsibilities ----------
class UserManager:
    def __init__(self):
        self.name = "Alice"
        self.dbConfig = "DB_URL"
    def print_name(self):
        print(self.name)
    def connect(self):
        print("connecting to", self.dbConfig)
    def shout_name(self):
        print(str(self.name).upper())
    def noop(self):
        return 42

# ---------- Good: split classes ----------
class User:
    def __init__(self):
        self.name = "Bob"
    def print_name(self):
        print(self.name)
    def shout_name(self):
        print(str(self.name).upper())

class DbConnector:
    def __init__(self):
        self.dbConfig = "DB_URL"
    def connect(self):
        print("connecting to", self.dbConfig)

# ---------- Demo ----------
if __name__ == '__main__':
    print("=== LCOM4 Demo (Python) ===\n")
    um = UserManager()
    comps, mf = lcom4_for_instance(um)
    print("UserManager methods and fields (detected):")
    for m, f in mf.items():
        print(f"  {m}: fields={sorted(f)}")
    print(f"UserManager LCOM4 (components) = {comps}")
    print("=>", "LACKS COHESION: should be split" if comps > 1 else "Cohesive")
    print()
    u = User(); db = DbConnector()
    print("User LCOM4 =", lcom4_for_instance(u)[0])
    print("DbConnector LCOM4 =", lcom4_for_instance(db)[0])
    print("\nInterpretation: Splitting responsibilities reduces LCOM (better cohesion).")
