import { useEffect, useState } from 'react';
import { afterIdle } from '@/lib/idle';

/**
 * Fica true depois do evento load + um momento ocioso do navegador.
 * Serve para adiar trabalho pesado e não essencial (canvas 3D, seções abaixo
 * da dobra) para depois da primeira pintura, sem disputar CPU com o hero.
 */
export function useIdleReady({ immediate = false, timeout = 2000 } = {}): boolean {
  const [ready, setReady] = useState(immediate);

  useEffect(() => {
    if (ready) return;
    return afterIdle(() => setReady(true), timeout);
  }, [ready, timeout]);

  return ready;
}
