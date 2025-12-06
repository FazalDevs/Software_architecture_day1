# examples/py/dit_notification.py
# Run with: python3 examples/py/dit_notification.py

import inspect

# ---------- Anti-pattern: Deep Inheritance ----------
class Notifier:
    prefix = '[NOTIFY]'
    def header(self): return f"{self.prefix} "

class ChannelNotifier(Notifier):
    def channel_name(self): return 'generic-channel'

class EmailNotifier(ChannelNotifier):
    def channel_name(self): return 'email'
    def send_email(self, address, body): return f"Email->{address}: {body}"

class TransactionalEmailNotifier(EmailNotifier):
    def send_transactional(self, address, body): return self.send_email(address, '[TX] ' + body)

class WelcomeEmailNotifier(TransactionalEmailNotifier):
    def send_welcome(self, address, name): return self.send_transactional(address, f"Welcome {name}!")

# ---------- Good pattern: Composition ----------
class EmailSender:
    def send(self, target, body): return f"Email->{target}: {body}"

class SMSSender:
    def send(self, target, body): return f"SMS->{target}: {body}"

class ComposedNotifier:
    def __init__(self, name, sender):
        self.name = name
        self.sender = sender
    def header(self): return f"[Composed:{self.name}] "
    def notify(self, target, body): return self.sender.send(target, body)

# ---------- Utility: compute DIT ----------
def get_dit(obj_or_class):
    cls = obj_or_class if inspect.isclass(obj_or_class) else obj_or_class.__class__
    mro = inspect.getmro(cls)
    # Exclude 'object' for practical DIT; include class itself
    return len([c for c in mro if c is not object])

# ---------- Demo ----------
def demo():
    print("=== DIT: Notification Demo (Python) ===\n")
    deep = WelcomeEmailNotifier()
    composed = ComposedNotifier("Compo", EmailSender())

    print("-- Actions --")
    print('deep.send_welcome =>', deep.send_welcome("alice@example.com","Alice"))
    print('composed.notify =>', composed.notify("bob@example.com","Hello Bob"))
    print()

    print("-- DITs --")
    print("WelcomeEmailNotifier DIT =", get_dit(WelcomeEmailNotifier))
    print("ComposedNotifier DIT =", get_dit(ComposedNotifier))
    print()

    print("-- Fragility demo --")
    print("Before patch:", deep.header())
    # Patch top-level Notifier.header
    def patched(self): return "[BROKEN_BASE] "
    Notifier.header = patched
    print("After patch:", deep.header())
    print("Composed header:", composed.header())
    print("\nInterpretation: base-class changes affect deep descendants; composition is safer.")

if __name__ == '__main__':
    demo()
