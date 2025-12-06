// examples/ts/rfc_demo.ts
// Run: npx ts-node examples/ts/rfc_demo.ts

/* ---------- RFC tracer ---------- */
const rfcMap = new Map<string, Set<string>>();

function registerExternalCall(owner: string, external: string) {
  if (!rfcMap.has(owner)) rfcMap.set(owner, new Set());
  rfcMap.get(owner)!.add(external);
}

function countOwnMethods(instance: any): number {
  const proto = Object.getPrototypeOf(instance);
  const names = Object.getOwnPropertyNames(proto);
  // exclude constructor
  return names.filter(n => typeof proto[n] === 'function' && n !== 'constructor').length;
}

function printRFC(instance: any, name?: string) {
  const owner = name ?? instance.constructor.name;
  const own = countOwnMethods(instance);
  const external = rfcMap.get(owner) ? rfcMap.get(owner)!.size : 0;
  console.log(`${owner}: ownMethods=${own}, externalCalls=${external} -> RFC = ${own + external}`);
}

/* ---------- Example collaborators (external services) ---------- */
class Auth { check(user: string) { /*...*/ } }
class Db { connect() { /*...*/ } save() { /*...*/ } }
class Email { send(addr: string, body: string) { /*...*/ } }
class Logger { log(msg: string) { /*...*/ } }

/* ---------- BAD: ChattyProcessor (high RFC) ---------- */
class ChattyProcessor {
  process(user: string) {
    // many direct external calls -> register them as external calls
    registerExternalCall(this.constructor.name, 'Auth.check');    new Auth().check(user);
    registerExternalCall(this.constructor.name, 'Db.connect');    new Db().connect();
    registerExternalCall(this.constructor.name, 'Db.save');       new Db().save();
    registerExternalCall(this.constructor.name, 'Email.send');    new Email().send(user, 'Welcome');
    registerExternalCall(this.constructor.name, 'Logger.log');    new Logger().log('processed');
  }

  helper() { /* an internal helper method */ }
}

/* ---------- GOOD: Facade hides many calls (low RFC) ---------- */
class TransactionFacade {
  // facade internally calls multiple services, but GoodProcessor only talks to facade
  handle(user: string) {
    // internal detail, not registered against GoodProcessor
    new Auth().check(user);
    new Db().connect(); new Db().save();
    new Email().send(user, 'Welcome (facade)');
    new Logger().log('facade processed');
  }
}

class CleanProcessor {
  process(user: string) {
    // single external call to the facade
    registerExternalCall(this.constructor.name, 'TransactionFacade.handle');
    new TransactionFacade().handle(user);
  }

  validate() { /* small internal method */ }
}

/* ---------- Run demo ---------- */
console.log('=== RFC Demo (TypeScript) ===\n');

const chatty = new ChattyProcessor();
chatty.process('alice@example.com');

const clean = new CleanProcessor();
clean.process('bob@example.com');

// Print RFC for each processor
printRFC(chatty, 'ChattyProcessor');
printRFC(clean, 'CleanProcessor');

console.log('\nInterpretation: ChattyProcessor directly calls many external methods → high RFC (chatty). CleanProcessor calls only one facade method → low RFC (delegates).');
