# examples/py/run.py
from text_transformer import BadTextProcessor, TextTransformer

lines = [
    '  Hello, World!  ',
    'This is a test.',
    'Replace me please.'
]

opts = {
    'trim': True,
    'removePunctuation': True,
    'replacements': {'Replace': 'Change', 'please': 'now'},
    'toUpper': False,
    'toLower': True
}

print('--- BAD ---')
bad = BadTextProcessor()
print(bad.process_all(lines, opts))

print('--- CLEAN ---')
clean = TextTransformer()
print(clean.process_all(lines, opts))
