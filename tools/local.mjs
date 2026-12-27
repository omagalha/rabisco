import { execFileSync } from 'node:child_process';
// Endereços e chaves do Supabase local, que são de mentira e iguais em qualquer computador
export function local() { const t = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); return Object.fromEntries([...t.matchAll(/^(\w+)="(.*)"$/gm)].map(m => [m[1], m[2]])); }
