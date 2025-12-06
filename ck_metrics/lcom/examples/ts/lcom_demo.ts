// examples/ts/lcom_demo.ts
// Run: npx ts-node examples/ts/lcom_demo.ts

function getMethodsAndFields(obj: any): Map<string, Set<string>> {
  const proto = Object.getPrototypeOf(obj);
  const names = Object.getOwnPropertyNames(proto)
    .filter(n => typeof proto[n] === 'function' && n !== 'constructor');
  const map = new Map<string, Set<string>>();
  for (const name of names) {
    const fn = proto[name];
    const src = fn.toString();
    const fields = new Set<string>();
    const re = /this\.([A-Za-z0-9_]+)/g;
    let m;
    while ((m = re.exec(src)) !== null) fields.add(m[1]);
    map.set(name, fields);
  }
  return map;
}

function lcom4ForInstance(obj: any): number {
  const map = getMethodsAndFields(obj);
  const methods = [...map.keys()];
  const adj = new Map<string, Set<string>>();
  for (const m of methods) adj.set(m, new Set());
  for (let i = 0; i < methods.length; i++) {
    for (let j = i + 1; j < methods.length; j++) {
      const mi = methods[i], mj = methods[j];
      const fi = map.get(mi)!, fj = map.get(mj)!;
      const inter = [...fi].filter(x => fj.has(x));
      if (inter.length > 0) {
        adj.get(mi)!.add(mj); adj.get(mj)!.add(mi);
      }
    }
  }
  // count connected components by DFS
  const seen = new Set<string>();
  let components = 0;
  for (const m of methods) {
    if (seen.has(m)) continue;
    components++;
    // DFS
    const stack = [m];
    while (stack.length) {
      const cur = stack.pop()!;
      if (seen.has(cur)) continue;
      seen.add(cur);
      for (const nb of adj.get(cur)!) if (!seen.has(nb)) stack.push(nb);
    }
  }
  return components;
}

// ---------- Poor: One class doing two things (High LCOM) ----------
class UserManager {
  name = "Alice";
  dbConfig = "DB_URL";

  printName() { console.log(this.name); }

  // unrelated: touches dbConfig only
  connect() { console.log("connecting to", this.dbConfig); }

  // another method touching name (so connected to printName)
  shoutName() { console.log(String(this.name).toUpperCase()); }

  // method that touches nothing (will be its own component if others don't share)
  noop() { return 42; }
}

// ---------- Good: split responsibilities (Low LCOM) ----------
class User {
  name = "Bob";
  printName() { console.log(this.name); }
  shoutName() { console.log(String(this.name).toUpperCase()); }
}

class DbConnector {
  dbConfig = "DB_URL";
  connect() { console.log("connecting to", this.dbConfig); }
}

// ---------- Run demo ----------
console.log("=== LCOM4 Demo (TypeScript) ===\n");

const um = new UserManager();
const lcomUm = lcom4ForInstance(um);
console.log("UserManager methods and fields (detected):");
console.log(getMethodsAndFields(um));
console.log(`UserManager LCOM4 (components) = ${lcomUm}`);
console.log(lcomUm > 1 ? "=> LACKS COHESION: should be split\n" : "=> Cohesive\n");

const u = new User();
const db = new DbConnector();
console.log("User LCOM4 =", lcom4ForInstance(u));
console.log("DbConnector LCOM4 =", lcom4ForInstance(db));
console.log("\nInterpretation: UserManager's methods form multiple disconnected groups (LCOM4>1). Splitting into User and DbConnector yields LCOM4=1 for each, better cohesion.");
