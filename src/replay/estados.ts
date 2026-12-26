import type { State } from '../physics';
// A ordem é parte do formato gravado: estado novo entra no fim, nunca no meio
export const ESTADOS = ['run', 'prep', 'air', 'vault', 'slide', 'roll', 'climb', 'stick', 'stumble', 'slam', 'wall', 'fall', 'salva', 'hang', 'caught', 'idle', 'balanco', 'descida', 'quica', 'apoio'] as const satisfies readonly State[];
const todos: Exclude<State, typeof ESTADOS[number]> extends never ? true : never = true; void todos; // esqueceu um? o build acusa
