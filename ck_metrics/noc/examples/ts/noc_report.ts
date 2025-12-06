// examples/ts/noc_report.ts
// Run: npx ts-node examples/ts/noc_report.ts

// ---------------- POOR: Concrete base class with logic (risky) ----------------
class BaseReport {
  // registry of immediate subclasses (we call register from subclasses at definition time)
  static children: string[] = [];

  // base logic: header formatting (dangerous if many children rely on it)
  formatHeader(title: string): string {
    // some non-trivial logic that children implicitly depend on
    const date = new Date().toISOString().split('T')[0];
    return `*** ${title.toUpperCase()} — ${date} ***`;
  }

  static registerChild(name: string) {
    BaseReport.children.push(name);
  }

  // default generate uses the base header
  generate(): string {
    return this.formatHeader('Base Report');
  }
}

// Subclasses MUST call registerChild to record NOC for BaseReport
class SalesReport extends BaseReport { static _ = BaseReport.registerChild('SalesReport'); generate() { return this.formatHeader('Sales Report') + '\nRows: ...'; } }
class InventoryReport extends BaseReport { static _ = BaseReport.registerChild('InventoryReport'); generate() { return this.formatHeader('Inventory Report') + '\nItems: ...'; } }
class HRReport extends BaseReport { static _ = BaseReport.registerChild('HRReport'); generate() { return this.formatHeader('HR Report') + '\nPeople: ...'; } }

// ---------------- GOOD: Abstraction with many implementers (healthy) ----------------
// We use an abstract class as a runtime-friendly "interface" (no implementation logic)
abstract class AbstractReport {
  static implementations: string[] = [];
  static registerImpl(name: string) { AbstractReport.implementations.push(name); }
  abstract generate(): string;
}

// concrete implementations register themselves (counts as NOC on abstraction)
class SalesReportImpl extends AbstractReport { static _ = AbstractReport.registerImpl('SalesReportImpl'); generate() { return '[SALES] records...'; } }
class InventoryReportImpl extends AbstractReport { static _ = AbstractReport.registerImpl('InventoryReportImpl'); generate() { return '[INVENTORY] items...'; } }
class HRReportImpl extends AbstractReport { static _ = AbstractReport.registerImpl('HRReportImpl'); generate() { return '[HR] people...'; } }
class FinanceReportImpl extends AbstractReport { static _ = AbstractReport.registerImpl('FinanceReportImpl'); generate() { return '[FINANCE] ledger...'; } }

// ---------------- Utility: print NOC and demo fragility ----------------
function printNOC() {
  console.log('--- NOC (Number of Children) ---');
  console.log(`BaseReport (concrete)    => NOC = ${BaseReport.children.length} (children: ${BaseReport.children.join(', ')})`);
  console.log(`AbstractReport (abstraction) => NOC = ${AbstractReport.implementations.length} (impls: ${AbstractReport.implementations.join(', ')})`);
  console.log('');
}

function fragilityDemo() {
  console.log('--- Fragility demo (concrete base) ---');
  const s = new SalesReport();
  console.log('Before change:');
  console.log(s.generate());
  // change base class behavior (simulate a team editing BaseReport.formatHeader)
  (BaseReport.prototype as any).formatHeader = function(title: string) {
    // broken change: forgot to upper-case, changed format unexpectedly
    return `++ ${title} ++`;
  };
  console.log('\nAfter change to BaseReport.formatHeader():');
  console.log(s.generate());
  console.log('\nInterpretation: changing concrete BaseReport logic affected SalesReport (and would affect all other BaseReport subclasses) — ripple risk.');
  console.log('');
}

function abstractionIsSafeDemo() {
  console.log('--- Abstraction demo (implementations are independent) ---');
  const s = new SalesReportImpl();
  console.log('SalesReportImpl.generate() =>', s.generate());
  // modify AbstractReport by adding a helper (but no logic children depend on)
  // In this demo AbstractReport has no implementation; adding helper doesn't change child behavior
  (AbstractReport as any).newHelper = () => 'helper';
  console.log('After adding helper to AbstractReport, SalesReportImpl.generate() still =>', s.generate());
  console.log('Interpretation: Abstract base with many implementers is stable (changes to the abstraction that do not change contract are safe).');
  console.log('');
}

// ---------------- Run everything ----------------
console.log('=== NOC Demo (TypeScript) ===\n');
printNOC();
fragilityDemo();
abstractionIsSafeDemo();
console.log('=== End ===');
