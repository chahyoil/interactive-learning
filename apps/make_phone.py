# python apps/make_phone.py : 웹 페이지(index.html)를 읽어 폰 버전 페이지(m.html)를 만들어요.
# 앱을 새로 만들거나 앱의 index.html이 바뀌면 다시 실행하세요. index.html은 읽기만 해요.
import glob, os
A = os.path.dirname(os.path.abspath(__file__))

def make(src, up):
    t = open(src, encoding='utf8').read()
    def put(old, new):
        nonlocal t
        assert t.count(old) == 1, f'{src}: {old!r} {t.count(old)}번'
        t = t.replace(old, new)
    put('<html lang="ko">', '<!-- 폰 버전: make_phone.py가 index.html로 만들어요. 직접 고치지 마세요. -->\n<html lang="ko" class="phone">')
    put('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"')
    put('</head>', f'<link rel="stylesheet" href="{up}shared/phone.css">\n</head>')
    put('</body>', f'<script src="{up}shared/phone.js"></script>\n</body>')
    open(os.path.join(os.path.dirname(src), 'm.html'), 'w', encoding='utf8', newline='\n').write(t)

apps = sorted(glob.glob(A + '/*/index.html'))
for f in apps: make(f, '../')
make(A + '/index.html', '')
print('폰 버전', len(apps), '개 앱 + 앱 모음')
