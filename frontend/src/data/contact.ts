import { profile } from './profile';

export interface ContactChannel {
  id: 'email' | 'linkedin' | 'github' | 'whatsapp';
  label: string;
  /** Texto secundário à direita (endereço, usuário…). */
  detail: string;
  /** null = canal ainda não configurado; não é exibido. */
  href: string | null;
}

export const contactSection = {
  eyebrow: 'Contato',
  title: 'Vamos conversar sobre qualidade?',
  intro:
    'Estou em busca de uma vaga de QA Júnior com foco em automação e dados. Escreva pelo formulário ou por um dos canais abaixo.',
  location: 'Vitória da Conquista, BA — aberto a híbrido e remoto',
  phoneLabel: 'Telefone',
  locationLabel: 'Localização',
  channelsLabel: 'Canais diretos',
} as const;

export const contactChannels: ContactChannel[] = [
  {
    id: 'email',
    label: 'E-mail',
    detail: profile.email,
    href: `mailto:${profile.email}`,
  },
  { id: 'linkedin', label: 'LinkedIn', detail: 'perfil', href: profile.linkedin },
  { id: 'github', label: 'GitHub', detail: 'código', href: profile.github },
  { id: 'whatsapp', label: 'WhatsApp', detail: profile.phoneDisplay, href: profile.whatsappHref },
];

export const contactForm = {
  legend: 'Enviar mensagem',
  fields: {
    name: { label: 'Nome', placeholder: 'Seu nome' },
    email: { label: 'E-mail', placeholder: 'voce@empresa.com' },
    message: {
      label: 'Mensagem',
      placeholder: 'Conte sobre a vaga, o projeto ou a ideia…',
    },
  },
  /** Campo-isca anti-spam, invisível para pessoas. */
  honeypotLabel: 'Deixe este campo em branco',
  errors: {
    nameRequired: 'Informe seu nome.',
    nameShort: 'O nome precisa de pelo menos 2 caracteres.',
    emailRequired: 'Informe seu e-mail.',
    emailInvalid: 'Esse e-mail não parece válido.',
    messageShort: 'Escreva pelo menos 10 caracteres.',
    messageLong: 'A mensagem pode ter no máximo 2000 caracteres.',
    generic: 'Não foi possível enviar agora. Tente de novo ou escreva direto para o e-mail.',
  },
  submit: 'Enviar mensagem',
  sending: 'Enviando…',
  success: 'Mensagem enviada! Retorno em breve.',
  limits: { nameMin: 2, nameMax: 80, messageMin: 10, messageMax: 2000 },
} as const;
