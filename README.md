<div align="center">

<img src="public/img/logo-full.png" alt="buckme" width="220" />

# buckme · O banco de Vice City

**Vice City não espera. O seu banco também não.**

Landing page conceitual de um banco digital fictício que vive no estado de Leonida.
Feita com Next.js, GSAP e Three.js, com cuidado de site premiado: tipografia, movimento e uma moeda 3D que atravessa a página.

[**Ver a demo ao vivo →**](https://buckme-bank-gta-demo.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88ce02?logo=greensock&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-r187-000?logo=threedotjs)
![License](https://img.shields.io/badge/licen%C3%A7a-MIT-a463ff)

</div>

---

## O que tem aqui

Uma página única, contada de cima a baixo como uma história:

| Seção | O que acontece |
| --- | --- |
| **Pré-carregamento** | A marca se enche de lilás conforme a página carrega e sai numa cortina dupla. Nada anima antes da hora. |
| **Hero** | Três cartões em leque, com inclinação 3D que segue o mouse, flutuação suave e brilho percorrendo o metal. |
| **Faixa** | Letreiro tipográfico que acelera com a velocidade da rolagem. |
| **Conta** | A seção fica presa na tela e a moeda **cai, quica e rola de pé** pelos três passos de abertura da conta. Cada passo acende quando ela passa. |
| **Benefícios** | A moeda despenca girando e pousa no centro, cercada pelos seis benefícios. |
| **Cartões** | Rolagem horizontal presa na tela, um cartão por vez, com as especificações de cada um. |
| **Manifesto** | Texto que acende palavra por palavra conforme você lê. |
| **App** | Composição em paralaxe com o celular, cartões e notificações flutuando. |
| **Leonida** | Mapa do estado feito de pontos. Uma onda de cobertura sai de Vice City e acende cidade por cidade. |
| **CTA** | Inspirado na tela de transação do celular do jogo: o convite fica onde ficaria a foto do perfil. |

### A moeda

A peça central é uma moeda escura com a marca roxa, renderizada em **Three.js** num único canvas fixo atrás do conteúdo:

- corpo metálico com borda serrilhada (mapa de relevo), aros em relevo e faces com anéis gravados, texto em volta e a marca com brilho próprio;
- iluminação de estúdio (`RoomEnvironment`) com luzes roxas de contorno;
- trajeto inteiro comandado pela rolagem (`ScrollTrigger`), em três fases: queda com quique, rolagem física sobre a trilha (o giro é distância ÷ raio) e queda final até o encaixe;
- o giro sempre fecha em voltas inteiras, então ela termina de frente para quem está vendo;
- depois de pousar, balança de leve e acompanha o ponteiro.

## Desempenho e acessibilidade

- **Three.js carregado sob demanda**: o import é dinâmico e só acontece no navegador, fora do carregamento inicial.
- **Renderização só quando aparece**: o laço de animação liga e desliga com um `IntersectionObserver`; a resolução tem teto (menor no celular) e tudo é descartado ao sair.
- **Shaders compilados antes do primeiro quadro** com `compileAsync`, para não engasgar na entrada.
- **`prefers-reduced-motion` respeitado em todo o site**: sem pré-carregamento, sem rolagens presas e com a moeda já no lugar final.
- Navegação com foco visível, `aria-current` na seção ativa do menu e textos alternativos nas imagens.
- Página 100% estática (`○ Static`), pronta para CDN.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack) e React 19
- [Tailwind CSS 4](https://tailwindcss.com)
- [GSAP 3](https://gsap.com) com ScrollTrigger e SplitText, via `@gsap/react`
- [Three.js](https://threejs.org) para a moeda
- [Lenis](https://lenis.darkroom.engineering) para a rolagem suave
- Fonte Plus Jakarta Sans via `next/font`

## Rodando localmente

```bash
git clone https://github.com/carlosresendeP/buckme-bank-gta.git
cd buckme-bank-gta
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | serve o build de produção |
| `npm run lint` | ESLint |

> Se depois de mudar classes do Tailwind algum estilo não aparecer, apague a pasta `.next/dev` e reinicie o servidor.

## Estrutura

```
src/
├── app/
│   ├── layout.tsx         fonte, metadados e rolagem suave
│   ├── page.tsx           ordem das seções
│   └── globals.css        tema, keyframes e ajustes globais
├── components/
│   ├── Preloader.tsx
│   ├── Navbar.tsx         barra flutuante com a seção ativa
│   ├── Hero.tsx
│   ├── VelocityMarquee.tsx
│   ├── CoinLayer.tsx      a moeda em Three.js e o trajeto dela
│   ├── AccountSteps.tsx   a trilha onde a moeda rola
│   ├── Benefits.tsx       o encaixe onde a moeda pousa
│   ├── CardsShowcase.tsx
│   ├── Statement.tsx
│   ├── AppParallax.tsx
│   ├── LeonidaMap.tsx     mapa de pontos em canvas
│   └── CtaFooter.tsx
├── data/
│   └── leonida-dots.ts    grade de pontos gerada a partir do contorno do mapa
└── lib/
    ├── gsap.ts            registro dos plugins
    └── loader.ts          sinal entre o pré-carregamento e as seções
```

## Deploy

O projeto é estático e roda direto na [Vercel](https://vercel.com) sem nenhuma configuração extra: importe o repositório e pronto.

## Aviso

Projeto conceitual de fã, feito para portfólio. **A buckme não é uma instituição financeira real.** Vice City, Leonida e as demais referências pertencem aos seus respectivos donos; este projeto não tem ligação com a Rockstar Games nem com a Take-Two Interactive. Nomes, valores e dados de conta exibidos na página são ilustrativos.

## Licença

Código sob a licença [MIT](LICENSE).
