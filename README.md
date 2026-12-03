# Looks Like It ✏️🤖

Jogo de desenho em várias rodadas: o jogo pede um objeto, você desenha em 20 segundos e uma rede neural tenta reconhecer o que você desenhou. Dá para desenhar com o **mouse** ou **no ar, com a webcam**, usando rastreamento de mão.

## Equipe

- Davi Freire Zanatta
- Gabriela Ribeiro Batista
- Gabrielle do Carmo Assunção
- Rayara Sousa Carvalho
---

> 🎬 **Vídeo demonstrativo:** [▶️ Assistir ao vídeo demonstrativo](src/video/demonstracao.mp4?raw=true)

<video width="100%" controls>
  <source src="src/video/demonstracao.mp4?raw=true" type="video/mp4">
</video>

## Telas do jogo

<p align="center">
  <img src="src/imgs/TelaInicial.png" alt="Tela inicial do jogo" width="720"><br>
  <em>Tela inicial</em>
</p>

<p align="center">
  <img src="src/imgs/TeladoJogo.png" alt="Tela de uma rodada do jogo" width="720"><br>
  <em>Rodada: o jogo pede um desenho e o tempo corre</em>
</p>

<p align="center">
  <img src="src/imgs/TelaFinal.png" alt="Tela de resultado" width="720"><br>
  <em>Tela de resultado com a pontuação</em>
</p>

## Sumário

- [Como o jogo funciona](#como-o-jogo-funciona)
- [Tecnologias](#tecnologias)
- [Instalação](#instalação)
- [Desenhar no ar com a webcam](#desenhar-no-ar-com-a-webcam)
- [Como o modelo foi treinado](#como-o-modelo-foi-treinado)
- [Treinar de novo ou trocar as categorias](#treinar-de-novo-ou-trocar-as-categorias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Problemas comuns](#problemas-comuns)
- [Equipe](#equipe)
- [Créditos e licença](#créditos-e-licença)

## Como o jogo funciona

1. Na tela inicial, clique em **Jogar**.
2. A cada rodada o jogo pede um desenho, por exemplo "uma estrela", e você tem **20 segundos** para desenhar.
3. Quando o tempo acaba (ou você avança), o modelo analisa o desenho. Se ele reconhecer o objeto pedido, você ganha um ponto.
4. Cada categoria aparece uma vez, em ordem aleatória. Com 7 categorias, o jogo tem **7 rodadas**.
5. No fim, a tela de resultado mostra a pontuação e se você ganhou ou perdeu.

**Categorias:** círculo, quadrado, triângulo, estrela, losango, nuvem e flor.

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Interface | React 16, React Router 5, Bootstrap 4, Sass |
| Reconhecimento do desenho | TensorFlow.js 4.22 (rede neural convolucional rodando no navegador) |
| Desenho no ar | MediaPipe Hands (arquivos locais em `public/mediapipe`) |
| Animações e sons | Typed.js, Tone.js |
| Treino do modelo | Python, TensorFlow/Keras, OpenCV, dados do Quick, Draw! |

## Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) **18 ou superior** e npm. O projeto foi compilado com o Node 24.
- Um navegador atual (Chrome recomendado).
- Webcam, só se quiser desenhar no ar. Com o mouse ela não é necessária.

Não precisa de Python para **jogar**. O Python só é usado para treinar o modelo de novo.

### Passo a passo

```bash
# 1. Baixe o projeto
git clone https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
cd SEU-REPOSITORIO

# 2. Instale as dependências
npm install

# 3. Rode o jogo
npm start
```

O navegador abre sozinho em `http://localhost:3000`.

Se o `npm install` acusar conflito de versões (`ERESOLVE`), use:

```bash
npm install --legacy-peer-deps
```

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm start` | Roda o jogo em modo de desenvolvimento |
| `npm run build` | Gera a versão final na pasta `build/` |
| `npm test` | Roda os testes de interface |
| `npm run deploy` | Publica a pasta `build/` no GitHub Pages (precisa do repositório configurado) |

## Desenhar no ar com a webcam

O jogo pode ser jogado com a webcam no lugar do mouse. Permita o acesso à câmera quando o navegador pedir (funciona em `localhost` ou `https`). Sem câmera, o mouse continua funcionando.

| Gesto | Ação |
|---|---|
| Só o dedo indicador levantado | Desenhar |
| Indicador e médio levantados | Mover sem desenhar |
| Mão aberta por 1 segundo | Limpar o quadro |

O quadrado verde na imagem da câmera mostra a área que corresponde ao quadro de desenho. O tempo da rodada só começa a contar depois que a câmera está pronta.

Os arquivos do MediaPipe ficam em `public/mediapipe/`, então o rastreamento de mão não depende de um CDN externo. **Não apague essa pasta.**

## Como o modelo foi treinado

O jogo não envia o desenho completo ao modelo. A cada rodada ele pega o quadro de desenho (300×300 pixels, traço preto de 12 px em fundo branco), reduz para **28×28** pixels em tons de cinza e normaliza os valores para o intervalo de 0 a 1.

**Rede neural** (saída com uma probabilidade por categoria):

```
Entrada 28×28×1
→ Conv2D 32 filtros 5×5 (passo 2) → MaxPooling 2×2
→ Conv2D 32 filtros 3×3           → MaxPooling 2×2
→ Flatten → Dense (7, softmax)
```

**Dados:** desenhos do [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset) (versão `simplified`, em traços). Em vez de usar os bitmaps prontos, o script de treino **redesenha cada exemplo do mesmo jeito que o jogo**: mesmo tamanho de quadro, mesma espessura de traço e mesma redução para 28×28. Assim o modelo treina com imagens iguais às que vai receber de quem joga. Também há pequenas variações de tamanho, posição, rotação e espelhamento.

**Exportação:** o script grava `model.json` e `group1-shard1of1`, o formato que o TensorFlow.js carrega.

## Treinar de novo ou trocar as categorias

Tudo fica na pasta `treino/`. Este passo é opcional: o modelo já treinado está em `public/assets/models/`.

1. Instale o **Python 3.12** (versões muito novas do Python ainda não têm TensorFlow disponível).
2. Crie um ambiente virtual e instale as dependências:

   ```bash
   cd treino
   py -3.12 -m venv .venv          # Windows
   .venv\Scripts\Activate.ps1      # Windows (PowerShell)
   # Linux/macOS: python3.12 -m venv .venv && source .venv/bin/activate

   pip install -r requirements.txt
   ```

3. (Opcional) Para mudar as categorias, edite a lista `CATEGORIES` no início de `train_quickdraw.py`. Cada item tem o nome no Quick, Draw! e o texto que aparece no jogo. Os nomes válidos estão na [lista oficial de categorias](https://github.com/googlecreativelab/quickdraw-dataset/blob/master/categories.txt).
4. Treine:

   ```bash
   python train_quickdraw.py
   ```

   Opções úteis: `--samples 20000` (desenhos por categoria) e `--epochs 15`.
5. O treino cria a pasta `treino/saida/`. Copie os arquivos para o jogo:

   | De `treino/saida/` | Para |
   |---|---|
   | `model.json` | `public/assets/models/model.json` |
   | `group1-shard1of1` | `public/assets/models/group1-shard1of1` |
   | `labels.json` | `src/labels.json` |

6. Rode `npm start` de novo. O número de rodadas acompanha a quantidade de categorias.

A **ordem** das categorias em `labels.json` precisa ser a mesma do treino. O script já gera o arquivo na ordem certa, então não edite à mão.

## Estrutura do projeto

```
.
├── public/
│   ├── assets/
│   │   ├── models/          # modelo treinado (model.json + pesos)
│   │   └── sounds/          # efeitos sonoros
│   ├── mediapipe/           # rastreamento de mão (arquivos locais)
│   └── index.html
├── src/
│   ├── components/SketchGame/
│   │   ├── components/      # canvas, câmera, cartões de pergunta e resposta
│   │   ├── hooks/           # rodadas, timer, desenho no ar, decisão da rodada
│   │   ├── providers/       # contexto do jogo
│   │   ├── utils/           # pré-processamento do desenho, rastreador de mão
│   │   └── SketchGame.config.js   # tempo, mensagens e categorias
│   ├── views/               # telas: início, jogo e resultado
│   └── labels.json          # nomes das categorias (mesma ordem do modelo)
├── treino/
│   ├── train_quickdraw.py   # treina e exporta o modelo
│   └── requirements.txt
├── imgs/                    # prints e GIF usados neste README
├── video/                   # vídeo demonstrativo (demonstracao.mp4)
├── package.json
└── README.md
```

## Problemas comuns

| Problema | O que fazer |
|---|---|
| `'cross-env' não é reconhecido` | Falta instalar as dependências. Rode `npm install`. |
| `npm install` falha com `ERESOLVE` | Use `npm install --legacy-peer-deps`. |
| Erro estranho de módulo ausente (por exemplo `isexe`) | Apague a pasta `node_modules` e rode `npm install` de novo. |
| Fica em "Iniciando a câmera..." | Permita a câmera no navegador. Sem câmera, use o mouse. |
| Mostra categorias antigas ou não carrega o modelo | Atualize com **Ctrl+Shift+R** para limpar o cache. |
| `pip install` não acha o TensorFlow | Use o Python 3.12 no ambiente virtual do treino. |

-----------------------------------------
Máquina testada - Lab 5 - 1199

## Retorno do Feedback

**Como incluir outro padrão de imagem, e mesmo se ele não for padrão do dataset**

Os nomes exibidos ficam em labels.json.
Os pesos e classes reconhecidas ficam em model.json.
Para incluir uma categoria já conhecida pelo modelo
Adicione o nome na lista, na mesma posição correspondente ao índice previsto pelo modelo:
[
  "um pássaro",
  "um livro",
  "um carro",
  "um gato",
  "uma cadeira",
  "uma flor",
  "um avião",
  "uma ovelha",
  "um navio",
  "um morango",
  "um cachorro"
]

A comparação é feita pelo índice em useRoundDecider.js:
labels[prediction[0]] === currentLabel

Portanto, no exemplo acima, o índice 10 do modelo deverá representar “um cachorro”.

Porém, o modelo atual possui apenas:
"dense": {
  "units": 10
}
Isso significa que ele aceita apenas dez classes, de índices 0 a 9. Não basta adicionar o nome ao JSON.

Para incluir uma categoria que não existe na base
É necessário treinar ou substituir o modelo:

1.Preparar imagens da nova categoria, por exemplo várias imagens de cachorros.
2.Treinar um novo modelo TensorFlow/Keras com 28 × 28 pixels e uma saída por categoria.
3.Converter o modelo para TensorFlow.js.
4.Substituir os arquivos dentro de public/assets/models/.
5.Atualizar labels.json, mantendo exatamente a ordem das classes do treinamento.
6.Alterar noRounds em SketchGame.config.js, se quiser disputar com todas as categorias.

Também é importante que o vetor labels e o modelo tenham o mesmo tamanho.

-----------------------------------------------------------------------------

**De onde as imagens vem?**

Durante o jogo: o jogador desenha no canvas em Canvas.js. Cada desenho é capturado por canvas.current e enviado ao modelo.
Durante o treinamento: o modelo foi treinado usando o conjunto de dados Google QuickDraw.

Em utils.js, o desenho é convertido em uma imagem de 28 × 28:
tf.browser
  .fromPixels(canvas.current)
  .resizeNearestNeighbor([28, 28])
  .mean(2)
  .expandDims(2)

O modelo no navegador foi criado a partir dessas imagens de treinamento e está armazenado em model.json.

Portanto:

O programa não baixa uma imagem pronta para cada questão.
Ele mostra apenas o nome da categoria.
O jogador cria uma imagem desenhando.
A imagem atual é comparada com o modelo treinado.
Para uma nova categoria que não existe no modelo, seria necessário coletar e utilizar novas imagens no treinamento. O projeto não contém essa base de dados ou um script de treinamento, apenas o modelo já convertido.

-------------------------------------------------------------------------

**Qual a variável que dita a precisão minima dos desenhos**

Não existe uma variável que controle diretamente o quanto o desenho precisa ser preciso.

Em useRoundDecider.js, o jogo utiliza apenas a classe com maior probabilidade:
tf.argMax(prediction)

Depois, essa classe é comparada diretamente com o nome solicitado:
if (labels[prediction[0]] === currentLabel)

Ou seja:

Não há threshold ou nível mínimo de confiança.
Mesmo uma previsão fraca pode ser aceita.
Qualquer classe com maior probabilidade vence.
A precisão depende principalmente da qualidade do desenho e do modelo treinado.
