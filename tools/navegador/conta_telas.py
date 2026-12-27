# A aba Conta em cada tamanho de tela, e a prova de que nenhum segredo vai dentro do jogo
from conta_apoio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=nova(b,sv(15)); meu(p); aba(p); entra(p,ANA,'Wanda_Wagner_WWW'[:10]+'_'+S); p.context.close()
    # Tamanhos de tela
    I=[]
    for w,h in ((568,320),(667,375),(844,390),(1024,768),(390,844)):
        p=nova(b,sv(15),w=w,h=h); meu(p); aba(p); ev(p,"()=>{for(let i=0;i<20;i++)rab.tick(1/60)}"); m=ev(p,FORA); I.append(foto(p)); I[-1].save(f'conta_{w}_visitante.png'); p.fill(CAMPO,ANA); sql(f"update auth.users set recovery_sent_at=now()-interval '1 hour' where email='{ANA}'"); n=len(cartas(ANA)); p.click(bt('pede')); p.wait_for_selector(bt('confirma'),timeout=15000); pronto(p); m+=ev(p,FORA); foto(p).save(f'conta_{w}_codigo.png'); p.fill(CAMPO,codigo(ANA,n)); p.click(bt('confirma')); p.wait_for_selector('.conta.dentro',timeout=15000); pronto(p); dados_(p); m+=ev(p,FORA); ev(p,"()=>{for(let i=0;i<20;i++)rab.tick(1/60)}"); foto(p).save(f'conta_{w}_dentro.png'); p.click(bt('troca')); m+=ev(p,FORA); foto(p).save(f'conta_{w}_apelido.png'); ok(f'{w}×{h}: tudo na tela, com botões de tocar',not m,m); p.context.close()
    b.close()
# Segredos: nada além da chave pública dentro do jogo
T={f:open(os.path.join(r,f),encoding='utf-8',errors='ignore').read() for r,_,fs in os.walk(PASTA) for f in fs if f.endswith(('.js','.html','.css','.json','.map','.webmanifest'))}; mal=[(f,k) for f,t in T.items() for k in (r'sb_secret_[A-Za-z0-9]{6}',r'postgres(ql)?://\w+:',r'super-secret',r'eyJ[\w-]{20,}\.eyJ') if re.search(k,t)]; ok('nenhum segredo dentro do jogo compilado',not mal,mal); ok('a chave pública está lá',any('sb_publishable_' in t for t in T.values()))
raiz=os.environ['RABISCO_RAIZ']
for nome,v in (('VITE_SUPABASE_PUBLISHABLE_KEY','sb_secret_exemplo'),('VITE_QUALQUER','eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.x'),('VITE_BANCO','postgresql://postgres:x@h/db')): r=subprocess.run(['node',os.path.join(raiz,'node_modules/vite/bin/vite.js'),'build','--outDir',os.path.join(PASTA,'..','lixo')],cwd=raiz,env={**os.environ,nome:v},capture_output=True,text=True); ok(f'chave secreta por engano em {nome}: a compilação para',r.returncode!=0 and 'não é uma chave pública' in r.stderr+r.stdout and v not in r.stderr+r.stdout,r.stderr[-300:])
print('TODOS PASSARAM' if all(R) else f'{R.count(False)} FALHARAM'); sys.exit(not all(R))
