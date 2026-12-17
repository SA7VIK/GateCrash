#!/usr/bin/env python3
"""Stamp every local script and stylesheet link in index.html with a short hash of that file.

A file's address changes only when the file itself changes, so a browser can never run an
old copy of one file next to a new copy of another, and unchanged files stay cached.
Run it before each commit (tools/pre-commit does it for you once installed as a git hook).
`python3 tools/stamp.py --check` exits with 1 if index.html is out of date, without changing it."""
import hashlib, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
page = root / 'index.html'
link = re.compile(r'((?:src|href)=")((?:js|css)/[^"?]+)(?:\?v=[0-9a-f]*)?(")')

def stamp(m):
    f = root / m.group(2)
    if not f.is_file():
        sys.exit(f'index.html links to {m.group(2)}, which does not exist')
    return f'{m.group(1)}{m.group(2)}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:10]}{m.group(3)}'

old = page.read_text()
new, n = link.subn(stamp, old)
if '--check' in sys.argv:
    sys.exit(0 if new == old else 'index.html has old version stamps: run python3 tools/stamp.py')
if new != old:
    page.write_text(new)
print(f'{n} links stamped' + ('' if new != old else ', nothing changed'))
