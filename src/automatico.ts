import { cargaDe } from './cosmeticos/carga';
// Gráficos no Auto. Recebe o tempo típico de quadro (a mediana de 30) e decide o que cede. Ordem: rastro e aura dos cosméticos, depois o cenário.
// Se uma mudança não ajudar, ela é desfeita: economia de bateria e telas de 30 quadros são lentas por outro motivo.
export class Automatico {
  alivio = 0; private lento = 0; private antes = 0; private teste = false; private fim = false;
  constructor(public nivel: number) {}
  // true = algo mudou, e é preciso aplicar nivel e alivio
  mede(med: number, efeitos: boolean): boolean {
    if (this.fim) return false;
    if (this.antes) { const nada = med > this.antes * .93 && med < .095; this.antes = 0;
      if (this.teste) { this.teste = false; if (nada) { this.alivio = 0; if (this.nivel < 2) { this.nivel++; this.antes = med; } else this.fim = true; return true; } } // não eram os cosméticos: devolve os efeitos e mexe no cenário
      else if (nada) { this.nivel--; this.fim = true; return true; } }
    this.lento = med > .03 ? 2 : med > .0195 ? this.lento + 1 : 0; if (this.lento < 2) return false; // muito lento cede na hora; um pouco lento, na segunda vez
    if (efeitos && cargaDe(this.nivel, this.alivio, false) < 2) { this.alivio = 2; this.teste = true; } else if (this.nivel < 2) this.nivel++; else return false;
    this.antes = med; this.lento = 0; return true;
  }
}
