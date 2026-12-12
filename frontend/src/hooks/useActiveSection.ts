import { useEffect, useState } from 'react';

/**
 * Retorna o id da seção que ocupa a faixa central da viewport.
 * Usado pelo indicador deslizante da navbar. As seções abaixo da dobra são
 * carregadas sob demanda, então o hook se re-inscreve quando elas surgem.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let observed: HTMLElement[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // Faixa fina no meio da tela: só uma seção cruza por vez.
      { rootMargin: '-45% 0px -50% 0px' },
    );

    const attach = () => {
      const found = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);
      if (found.length === observed.length) return;
      observer.disconnect();
      found.forEach((el) => observer.observe(el));
      observed = found;
    };

    attach();
    const mutations = new MutationObserver(attach);
    mutations.observe(document.body, { childList: true, subtree: true });

    // Acima da primeira seção (hero) nenhum link fica ativo.
    const onScroll = () => {
      const first = observed[0];
      if (first && first.getBoundingClientRect().top > window.innerHeight * 0.5) setActive(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [ids]);

  return active;
}
