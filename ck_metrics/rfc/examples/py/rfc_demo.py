# examples/py/rfc_demo.py
# Run: python3 examples/py/rfc_demo.py

from collections import defaultdict
import inspect

# ---------- RFC tracer ----------
rfc = defaultdict(set)
def register_external_call(owner: str, external: str):
    rfc[owner].add(external)

def count_own_methods(obj) -> int:
    cls = obj.__class__
    # count functions defined on the class (not inherited from object)
    methods = [m for m, _ in inspect.getmembers(cls, predicate=inspect.isfunction) if m != '__init__']
    return len(methods)

def print_rfc(obj, name=None):
    owner = name or obj.__class__.__name__
    own = count_own_methods(obj)
    external = len(rfc.get(owner, set()))
    print(f"{owner}: ownMethods={own}, externalCalls={external} -> RFC = {own + external}")

# ---------- External collaborators ----------
class Auth:
    def check(self, user): pass

class Db:
    def connect(self): pass
    def save(self): pass

class Email:
    def send(self, addr, body): pass

class Logger:
    def log(self, msg): pass

# ---------- BAD: ChattyProcessor (high RFC) ----------
class ChattyProcessor:
    def process(self, user):
        register_external_call(self.__class__.__name__, 'Auth.check'); Auth().check(user)
        register_external_call(self.__class__.__name__, 'Db.connect'); Db().connect()
        register_external_call(self.__class__.__name__, 'Db.save'); Db().save()
        register_external_call(self.__class__.__name__, 'Email.send'); Email().send(user, 'Welcome')
        register_external_call(self.__class__.__name__, 'Logger.log'); Logger().log('processed')

    def helper(self): pass

# ---------- GOOD: CleanProcessor uses a facade (low RFC) ----------
class TransactionFacade:
    def handle(self, user):
        Auth().check(user)
        Db().connect(); Db().save()
        Email().send(user, 'Welcome (facade)')
        Logger().log('facade processed')

class CleanProcessor:
    def process(self, user):
        register_external_call(self.__class__.__name__, 'TransactionFacade.handle')
        TransactionFacade().handle(user)

    def validate(self): pass

# ---------- Run demo ----------
if __name__ == '__main__':
    print("=== RFC Demo (Python) ===\n")
    c = ChattyProcessor()
    c.process('alice@example.com')

    g = CleanProcessor()
    g.process('bob@example.com')

    print_rfc(c, 'ChattyProcessor')
    print_rfc(g, 'CleanProcessor')

    print("\nInterpretation: ChattyProcessor is chatty (high RFC). CleanProcessor delegates to one facade method (low RFC).")
