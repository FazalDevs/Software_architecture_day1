// examples/ts/dit_notification.ts
// Run with: npx ts-node examples/ts/dit_notification.ts

/* ---------- Anti-pattern: Deep Inheritance ---------- */
class Notifier {
  prefix = '[NOTIFY]';
  header() { return `${this.prefix} `; }
}

class ChannelNotifier extends Notifier {
  channelName(): string { return 'generic-channel'; }
}

class EmailNotifier extends ChannelNotifier {
  channelName() { return 'email'; }
  sendEmail(address: string, body: string) { return `Email->${address}: ${body}`; }
}

class TransactionalEmailNotifier extends EmailNotifier {
  sendTransactional(address: string, body: string) {
    return `${this.sendEmail(address, '[TX] ' + body)}`;
  }
}

class WelcomeEmailNotifier extends TransactionalEmailNotifier {
  sendWelcome(address: string, name: string) {
    return this.sendTransactional(address, `Welcome ${name}!`);
  }
}

/* ---------- Good pattern: Composition (Strategy) ---------- */
type Sender = { send(target: string, body: string): string };

const EmailSender: Sender = {
  send(target: string, body: string) { return `Email->${target}: ${body}`; }
};

const SMSSender: Sender = {
  send(target: string, body: string) { return `SMS->${target}: ${body}`; }
};

class ComposedNotifier {
  constructor(public name: string, private sender: Sender) {}
  header() { return `[Composed:${this.name}] `; }
  notify(target: string, body: string) { return this.sender.send(target, body); }
}

/* ---------- Utility: compute DIT (prototype chain depth) ---------- */
function getDIT(obj: any): number {
  let count = 0;
  let proto = Object.getPrototypeOf(obj);
  while (proto && proto !== Object.prototype) {
    count++;
    proto = Object.getPrototypeOf(proto);
  }
  return count + 1; // include class itself as 1 to align with typical DIT definitions
}

/* ---------- Demo ---------- */
function demo() {
  console.log('=== DIT: Notification Demo ===\n');

  const deep = new WelcomeEmailNotifier();
  const composed = new ComposedNotifier('Compo', EmailSender);

  console.log('-- Actions --');
  console.log('deep.sendWelcome("alice@example.com","Alice") =>', deep.sendWelcome('alice@example.com','Alice'));
  console.log('composed.notify("bob@example.com","Hello Bob") =>', composed.notify('bob@example.com','Hello Bob'));
  console.log();

  console.log('-- DITs --');
  console.log('WelcomeEmailNotifier DIT =', getDIT(deep));
  console.log('ComposedNotifier DIT =', getDIT(composed));
  console.log();

  console.log('-- Fragility demo --');
  console.log('Before patch: deep.header() =>', deep.header());
  // Patch base Notifier.header (simulates a risky change in the top ancestor)
  (Notifier.prototype as any).header = function() { return '[BROKEN_BASE] '; };
  console.log('After patch:  deep.header() =>', deep.header());
  // Composed notifier has its own header method; it's unaffected
  console.log('composed.header() =>', composed.header());
  console.log();

  console.log('Interpretation: deep inheritance means base changes propagate unexpectedly.');
  console.log('Composition keeps behavior local to the composed object.');
}
demo();
