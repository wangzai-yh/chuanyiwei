# -*- coding: utf-8 -*-
"""Build the self-contained 串一味.html from the source fragments."""
import base64
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCES = ('10_data.js', '20_gfx.js', '30_audio.js', '40_core.js', '50_render.js', '60_input.js')
PORTRAIT_REFERENCE = './assets/cici.png'


def main():
    source_dir = ROOT / 'build'
    scripts = [source_dir / name for name in SOURCES]
    script = '\n'.join(path.read_text(encoding='utf-8') for path in scripts)
    if script.count(PORTRAIT_REFERENCE) != 1:
        raise ValueError('需要且只能有一个本地糍糍立绘引用')

    node = shutil.which('node')
    if node:
        check = (
            "const fs = require('node:fs'); "
            "const code = process.argv.slice(1).map(f => fs.readFileSync(f, 'utf8')).join('\\n'); "
            "new (require('node:vm').Script)(code, {filename:'chuanyw.js'});"
        )
        subprocess.run([node, '-e', check, *map(str, scripts)], check=True)
        print('Node.js syntax check: OK')
    else:
        print('未找到 Node.js，跳过语法检查。', file=sys.stderr)

    image = (ROOT / 'assets' / 'cici.png').read_bytes()
    data_url = 'data:image/png;base64,' + base64.b64encode(image).decode('ascii')
    script = script.replace(PORTRAIT_REFERENCE, data_url, 1)

    head = (source_dir / 'head.html').read_text(encoding='utf-8')
    tail = (source_dir / 'tail.html').read_text(encoding='utf-8')
    output = ROOT / '串一味.html'
    output.write_text('\n'.join((head, script, tail)), encoding='utf-8', newline='\n')
    print(f'{output.name}  ({output.stat().st_size / 1024:,.0f} KiB)')


if __name__ == '__main__':
    main()
