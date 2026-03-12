# 確認沒有殘留

import os
found = []
for r,d,files in os.walk('.'):
    d[:] = [x for x in d if x not in {'node_modules','.git','venv'}]
    for f in files:
        p = os.path.join(r,f)
        try:
            c = open(p,encoding='utf-8').read()
            if '<<<<<<<' in c: found.append(p)
        except: pass
print('殘留:', found if found else '無，全部乾淨！')
