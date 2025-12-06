# examples/py/noc_report.py
# Run: python3 examples/py/noc_report.py

# ---------------- POOR: Concrete Base with logic (risky) ----------------
class BaseReport:
    # automatic registry of immediate subclasses using __init_subclass__
    children = []

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        # register subclass name
        BaseReport.children.append(cls.__name__)

    def format_header(self, title: str) -> str:
        # logic that all subclasses implicitly depend on
        from datetime import date
        return f"*** {title.upper()} — {date.today().isoformat()} ***"

    def generate(self) -> str:
        return self.format_header("Base Report")

class SalesReport(BaseReport):
    def generate(self): return self.format_header("Sales Report") + "\nRows: ..."

class InventoryReport(BaseReport):
    def generate(self): return self.format_header("Inventory Report") + "\nItems: ..."

class HRReport(BaseReport):
    def generate(self): return self.format_header("HR Report") + "\nPeople: ..."


# ---------------- GOOD: Abstraction (interface-like) ----------------
from abc import ABC, abstractmethod

class AbstractReport(ABC):
    implementations = []

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        AbstractReport.implementations.append(cls.__name__)

    @abstractmethod
    def generate(self) -> str:
        pass

class SalesReportImpl(AbstractReport):
    def generate(self): return "[SALES] records..."

class InventoryReportImpl(AbstractReport):
    def generate(self): return "[INVENTORY] items..."

class HRReportImpl(AbstractReport):
    def generate(self): return "[HR] people..."

class FinanceReportImpl(AbstractReport):
    def generate(self): return "[FINANCE] ledger..."


# ---------------- Utility & Demos ----------------
def print_noc():
    print('--- NOC (Number of Children) ---')
    print(f"BaseReport (concrete)    => NOC = {len(BaseReport.children)} (children: {', '.join(BaseReport.children)})")
    print(f"AbstractReport (abstraction) => NOC = {len(AbstractReport.implementations)} (impls: {', '.join(AbstractReport.implementations)})")
    print()

def fragility_demo():
    print('--- Fragility demo (concrete base) ---')
    s = SalesReport()
    print('Before change:')
    print(s.generate())
    # Change BaseReport.format_header (simulate risky change)
    def broken(self, title):
        return f'++ {title} ++'
    BaseReport.format_header = broken
    print('\nAfter change to BaseReport.format_header():')
    print(s.generate())
    print('\nInterpretation: changing BaseReport logic affected SalesReport (and would affect all subclasses).')
    print()

def abstraction_demo():
    print('--- Abstraction demo (implementations independent) ---')
    s = SalesReportImpl()
    print('SalesReportImpl.generate() =>', s.generate())
    # add a helper to AbstractReport, but it doesn't change contract
    AbstractReport.new_helper = lambda : 'helper'
    print('After adding helper to AbstractReport, SalesReportImpl.generate() still =>', s.generate())
    print('Interpretation: Abstract base with many implementers is stable when contract unchanged.')
    print()

if __name__ == '__main__':
    print('=== NOC Demo (Python) ===\n')
    print_noc()
    fragility_demo()
    abstraction_demo()
    print('=== End ===')
