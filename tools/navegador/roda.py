#!/usr/bin/env python3
"""Testes no navegador (Chromium, sem tela). Uso, na raiz do projeto:
  python3 tools/navegador/roda.py                 roda todos, menos conta e desempenho (uns 5 a 10 minutos)
  python3 tools/navegador/roda.py sem_fim_2 replays   só esses
  python3 tools/navegador/roda.py conta conta_telas conta_nuvem conta_nuvem_telas conta_sozinho conta_falhas conta_trocas conta_aparelhos conta_resgate conta_fatos conta_comunidade conta_salas   precisa de Docker e de `npx supabase start` antes
Antes, uma vez: pip install -r tools/navegador/requisitos.txt && python3 -m playwright install chromium
No Windows, troque python3 por py.
Compara com versões antigas do jogo: baixa do git e compila em .versoes/ (fora do repositório). Fotos e sons de conferência caem em .versoes/saida."""
import os, re, subprocess, sys, tarfile, io, time
from concurrent.futures import ThreadPoolExecutor
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); V = os.path.join(RAIZ, '.versoes'); SAIDA = os.path.join(V, 'saida')
ANTIGAS = {4198: ('0.20.0', '6c6e11d'), 4197: ('0.23.1', '1450432'), 4196: ('0.24.0', 'e5b0eb7'), 4194: ('0.25.2', 'ab4f056'), 4300: ('0.26.1', 'ac70c53'), 4301: ('0.27.0', 'c5e5724'), 4327: ('0.27.1', 'a48ba75'), 4302: ('0.30.0', '50a68af')}
USA = dict(historia=[4197], replays=[4196], cadernos_6_e_7=[4194], sem_fim_2=[4300], papelaria=[4198], desempenho=[4301], conta_nuvem=[4327], papel_rasgado=[4327], alem_volta=[4302])
TODOS = ['historia', 'replays', 'desafio_por_link', 'papelaria', 'laboratorio', 'paredes', 'cadernos_6_e_7', 'estante_no_celular', 'sons_manobras', 'sons_download', 'sem_fim_2', 'papel_rasgado', 'sons_da_viagem', 'virada', 'estabilidade', 'alem', 'alem_volta', 'oficina_editor', 'oficina_jogo', 'oficina_guarda', 'conta', 'conta_telas', 'conta_nuvem', 'conta_nuvem_telas', 'conta_sozinho', 'conta_falhas', 'conta_trocas', 'conta_aparelhos', 'conta_resgate', 'conta_fatos', 'conta_comunidade', 'conta_peso', 'conta_salas', 'desempenho']
quais = sys.argv[1:] or TODOS[:-14] # conta e desempenho, só pedindo pelo nome
for q in quais:
    if q not in TODOS: sys.exit(f'não conheço "{q}". Existem: {", ".join(TODOS)}')
os.makedirs(SAIDA, exist_ok=True); compila = lambda pasta: subprocess.run(['node', os.path.join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], cwd=pasta, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def antiga(v, commit):
    p = os.path.join(V, 'v' + v)
    if not os.path.exists(os.path.join(p, 'dist', 'index.html')):
        print(f'compilando a v{v}…', flush=True); os.makedirs(p, exist_ok=True); z = subprocess.run(['git', 'archive', commit], cwd=RAIZ, check=True, stdout=subprocess.PIPE).stdout; tarfile.open(fileobj=io.BytesIO(z)).extractall(p, filter='data')
        compila(p) # as dependências vêm da pasta do projeto, logo acima
    return os.path.join(p, 'dist')
print('compilando a versão atual…', flush=True); compila(RAIZ); S = []; ruins = []
try:
    portas = {4199: os.path.join(RAIZ, 'dist')}
    for q in quais:
        for n in USA.get(q, []): portas[n] = antiga(*ANTIGAS[n])
    extra = {}
    if any(q.startswith('conta') for q in quais): # o jogo compilado com a conta ligada, apontando para o Supabase local
        t = subprocess.run(['npx', 'supabase', 'status', '-o', 'env'], cwd=RAIZ, capture_output=True, text=True).stdout; L = dict(re.findall(r'^(\w+)="(.*)"$', t, re.M))
        if 'API_URL' not in L: sys.exit('o Supabase local não está rodando: npx supabase start')
        P = os.path.join(V, 'conta'); subprocess.run(['node', os.path.join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', P, '--emptyOutDir'], cwd=RAIZ, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env={**os.environ, 'VITE_SUPABASE_URL': L['API_URL'], 'VITE_SUPABASE_PUBLISHABLE_KEY': L['PUBLISHABLE_KEY']})
        portas[4310] = P; extra = dict(CONTA_API=L['API_URL'], CONTA_CORREIO=L.get('MAILPIT_URL') or L['INBUCKET_URL'], CONTA_BANCO=L['DB_URL'], CONTA_PASTA=P)
    if 'conta_salas' in quais: # o servidor das salas de verdade, com a conferência de sessão no Supabase local, entregando ele mesmo o jogo
        P2 = os.path.join(V, 'salas'); salas = os.path.join(RAIZ, 'salas'); chaves = {'SUPABASE_URL': L['API_URL'], 'SUPABASE_PUBLISHABLE_KEY': L['PUBLISHABLE_KEY']}
        if not os.path.exists(os.path.join(salas, 'node_modules')): sys.exit('falta: cd salas && npm install')
        subprocess.run(['node', os.path.join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', P2, '--emptyOutDir'], cwd=RAIZ, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env={**os.environ, 'VITE_SUPABASE_URL': L['API_URL'], 'VITE_SUPABASE_PUBLISHABLE_KEY': L['PUBLISHABLE_KEY'], 'VITE_SALAS_URL': 'aqui'})
        subprocess.run(['node', 'monta.mjs', 'servidor'], cwd=salas, check=True); S.append(subprocess.Popen(['node', os.path.join('dist', 'servidor', 'servidor.js')], cwd=salas, stdout=open(os.path.join(SAIDA, 'servidor_salas.txt'), 'w'), stderr=subprocess.STDOUT, env={**os.environ, **chaves, 'PORT': '4311', 'PASTA': P2}))
    for n, d in portas.items(): S.append(subprocess.Popen([sys.executable, '-m', 'http.server', str(n)], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    time.sleep(1.5); mortos = [n for n, s in zip(portas, S[-len(portas):]) if s.poll() is not None]
    if mortos: sys.exit(f'porta ocupada: {mortos}. Feche o que estiver usando e tente de novo.')
    amb = {**os.environ, **extra, 'PYTHONUTF8': '1', 'RABISCO_RAIZ': RAIZ, 'PYTHONPATH': os.pathsep.join([os.path.join(AQUI, 'apoio'), AQUI])}
    def roda(q):
        t = time.time()
        try: r = subprocess.run([sys.executable, os.path.join(AQUI, q + '.py')], cwd=SAIDA, env=amb, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding='utf-8', errors='replace', timeout=900); s, cod = r.stdout, r.returncode
        except subprocess.TimeoutExpired as e: s, cod = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else e.stdout or '', 'tempo'
        open(os.path.join(SAIDA, q + '.txt'), 'w', encoding='utf-8').write(s); bons = len(re.findall(r'^ok\b', s, re.M | re.I)); f = [l for l in s.splitlines() if l.startswith('FALHA')]; bem = cod == 0 and not f
        print(f'{"ok   " if bem else "FALHA"} {q}: {bons} verificações, {time.time() - t:.0f} s' + ('' if bem else f' (saída {cod}; veja .versoes/saida/{q}.txt)'), flush=True)
        if q == 'desempenho': print(s)
        for l in f[:5]: print('      ', l[:300])
        if not bem: ruins.append(q)
    juntos = [q for q in quais if q.startswith('conta')] # estes passam o tempo esperando o servidor: rodam ao mesmo tempo, cada um com as suas contas
    with ThreadPoolExecutor(4) as T: list(T.map(roda, juntos))
    # os que só andam o jogo passo a passo rodam três de cada vez; os que medem tempo de verdade, som ou ritmo, um por vez, depois. FILA=1 põe todos em fila
    lado = [q for q in quais if q not in juntos and not q.startswith('sons') and q not in ('desempenho', 'estabilidade', 'virada')] if not os.environ.get('FILA') else []
    with ThreadPoolExecutor(3) as T: list(T.map(roda, lado))
    for q in quais:
        if q not in juntos and q not in lado: roda(q)
finally:
    for s in S: s.terminate()
print('Tudo certo' if not ruins else f'Com problema: {", ".join(ruins)}'); sys.exit(bool(ruins))
