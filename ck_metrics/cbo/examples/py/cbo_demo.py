# examples/py/cbo_demo.py
# Run: python3 examples/py/cbo_demo.py

from collections import defaultdict

# ---------- CBO tracker ----------
coupling = defaultdict(set)
def register_dependency(owner: str, dep: str):
    coupling[owner].add(dep)

# ---------- Supporting classes ----------
class Logger:
    def log(self, msg: str): pass

class NetworkClient:
    def post(self, url: str, payload: dict): pass

class DeviceRepo:
    def get_devices(self): return ['lamp1','fan1']

class PaymentGateway:
    def charge(self, amount: float): pass

# ---------- BAD controller (high coupling) ----------
class BadController:
    def perform_scene(self, scene_name: str):
        logger = Logger(); register_dependency(self.__class__.__name__, 'Logger')
        net = NetworkClient(); register_dependency(self.__class__.__name__, 'NetworkClient')
        repo = DeviceRepo(); register_dependency(self.__class__.__name__, 'DeviceRepo')
        pay = PaymentGateway(); register_dependency(self.__class__.__name__, 'PaymentGateway')

        logger.log(f'Applying {scene_name}')
        devices = repo.get_devices()
        net.post('/apply', {'scene': scene_name, 'devices': devices})
        pay.charge(0.99)
        logger.log('Scene applied (BadController)')

# ---------- GOOD controller (lower direct coupling) ----------
class DeviceManager:
    def __init__(self, repo=None, net=None):
        self.repo = repo or DeviceRepo()
        self.net = net or NetworkClient()
        register_dependency(self.__class__.__name__, 'DeviceRepo')
        register_dependency(self.__class__.__name__, 'NetworkClient')
    def apply_scene(self, scene_name: str):
        devices = self.repo.get_devices()
        self.net.post('/apply', {'scene': scene_name, 'devices': devices})
        return devices

class Notifier:
    def __init__(self, logger=None):
        self.logger = logger or Logger()
        register_dependency(self.__class__.__name__, 'Logger')
    def notify(self, msg: str): self.logger.log(msg)

class GoodController:
    def __init__(self, manager=None, notifier=None):
        self.manager = manager or DeviceManager()
        self.notifier = notifier or Notifier()
        register_dependency(self.__class__.__name__, 'DeviceManager')
        register_dependency(self.__class__.__name__, 'Notifier')
    def run_scene(self, scene_name: str):
        self.notifier.notify(f'Applying scene {scene_name}')
        devices = self.manager.apply_scene(scene_name)
        self.notifier.notify(f'Applied scene to {len(devices)} devices (GoodController)')

# ---------- demo & print ----------
def print_cbo():
    print('--- CBO Summary (direct dependencies count per class) ---')
    for owner, deps in coupling.items():
        print(f'{owner}: CBO = {len(deps)} (depends on: {", ".join(sorted(deps))})')
    print()

print('=== CBO Demo (Python) ===\n')

b = BadController()
b.perform_scene('evening')

g = GoodController()
g.run_scene('morning')

print_cbo()
print('Interpretation: BadController directly depends on multiple concrete classes (high CBO). GoodController depends on fewer collaborators, which reduces direct coupling and improves testability.')
