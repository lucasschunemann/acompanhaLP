# Acompanha · landing page

Landing page do Acompanha (plano básico, tese "devolver tempo"), feita como peça de portfólio de UX/UI.
Site estático, sem etapa de build: HTML, CSS e JavaScript puros, com GSAP (ScrollTrigger, SplitText) e Lenis copiados em `vendor/`.

## Rodar

```bash
python3 -m http.server 8765
```

Depois abra http://localhost:8765.

## Estrutura

- `index.html`: todas as seções e o conteúdo
- `css/style.css`: tokens do arquivo de produto (#FCFCFA, verde #10C28E, Plus Jakarta Sans e Inter) e layout
- `js/main.js`: motion e interações
- `assets/img/`: fotos de produto recortadas do Figma (provisórias, trocar pelo catálogo)
- `vendor/`: GSAP, Lenis e fontes locais

## Peças interativas

1. **Hero**: a conversa do WhatsApp se escreve sozinha, com paralaxe de mouse e de rolagem.
2. **Caos → ordem**: seção fixa na rolagem em que 14 papéis (DANFE, boleto, post-it, caderno, planilha) viram uma mensagem.
3. **Simulador**: uma semana completa no WhatsApp, com pedido editável, envio pelo lojista, resposta do representante e cronômetro.
4. **Teste de dez segundos**: duas rodadas cronometradas, planilha contra mensagem, com resultado comparado.
5. **Ritmo**: rolagem horizontal do dia da instalação ao dia 1 do mês.
6. **Painel**: desktop que se levanta com a rolagem, tarefas clicáveis e o estado "Semana em dia"; celular com barra de abas animada por mola.
7. **Calculadora**: horas por ano e segundas-feiras devolvidas, com a conta aberta.
8. **Vocabulário**: o termo técnico é riscado e reescrito na língua do balcão.
9. **Personalização**: nome e loja do visitante aplicados à página inteira (localStorage).
10. **Modo case** (tecla N): marcadores sobre a própria página explicam as decisões de design.

Tudo respeita `prefers-reduced-motion`: sem coreografia, só os estados finais.
