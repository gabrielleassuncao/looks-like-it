# Looks Like It ✏️🤖

Jogo de desenho em várias rodadas: o jogo pede um objeto, você desenha em 20 segundos e uma rede neural tenta reconhecer o que você desenhou. Dá para desenhar com o **mouse** ou **no ar, com a webcam**, usando rastreamento de mão.

## Equipe

- Davi Freire Zanatta
- Gabriela Ribeiro Batista
- Gabrielle do Carmo Assunção
- Rayara Sousa Carvalho

---
> 🎬 **Vídeo demonstrativo:** 

https://github.com/user-attachments/assets/b7123972-28aa-46c9-9104-65307ce32f4e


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
- [Estrutura do repositório](#estrutura-do-repositório)
- [Problemas comuns](#problemas-comuns)
- [Retorno do Feedback](#retorno-do-feedback)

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
| Desenho no ar | MediaPipe Hands (arquivos locais em `src/public/mediapipe`) |
| Animações e sons | Typed.js, Tone.js |
| Treino do modelo | Python, TensorFlow/Keras, OpenCV, dados do Quick, Draw! |

## Instalação

O código do jogo fica na pasta **`src/`** deste repositório. Todos os comandos `npm` precisam ser rodados dentro dela.

### Pré-requisitos

- [Node.js](https://nodejs.org/) **18 ou superior** e npm. O projeto foi compilado com o Node 24.
- Um navegador atual (Chrome recomendado).
- Webcam, só se quiser desenhar no ar. Com o mouse ela não é necessária.

Não precisa de Python para **jogar**. O Python só é usado para treinar o modelo de novo.

### Passo a passo

```bash
# 1. Baixe o projeto e entre na pasta do código
git clone https://github.com/ICEI-PUC-Minas-PPC-CC/vcrm-project-projeto-group-2.git
cd vcrm-project-projeto-group-2/src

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

Rode sempre dentro da pasta `src/`.

| Comando | O que faz |
|---|---|
| `npm start` | Roda o jogo em modo de desenvolvimento |
| `npm run build` | Gera a versão final na pasta `src/build/` |
| `npm test` | Roda os testes de interface |
| `npm run deploy` | Publica a pasta `build/` no GitHub Pages (confira o campo `homepage` do `package.json` antes) |

## Desenhar no ar com a webcam

O jogo pode ser jogado com a webcam no lugar do mouse. Permita o acesso à câmera quando o navegador pedir (funciona em `localhost` ou `https`). Sem câmera, o mouse continua funcionando.

| Gesto | Ação |
|---|---|
| Só o dedo indicador levantado | Desenhar |
| Indicador e médio levantados | Mover sem desenhar |
| Mão aberta por 1 segundo | Limpar o quadro |

O quadrado verde na imagem da câmera mostra a área que corresponde ao quadro de desenho. O tempo da rodada só começa a contar depois que a câmera está pronta.

Os arquivos do MediaPipe ficam em `src/public/mediapipe/`, então o rastreamento de mão não depende de um CDN externo. **Não apague essa pasta.**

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

Todos os caminhos desta seção são relativos à pasta **`src/`** do repositório. O script de treino fica em `src/treino/`. Este passo é opcional: o modelo já treinado está em `src/public/assets/models/`.

1. Instale o **Python 3.12** (versões muito novas do Python ainda não têm TensorFlow disponível).
2. Crie um ambiente virtual e instale as dependências:

   ```bash
   cd src/treino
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
5. O treino cria a pasta `treino/saida/`. Copie os arquivos para o jogo (caminhos a partir de `src/`):

   | De `treino/saida/` | Para |
   |---|---|
   | `model.json` | `public/assets/models/model.json` |
   | `group1-shard1of1` | `public/assets/models/group1-shard1of1` |
   | `labels.json` | `src/labels.json` |

6. Rode `npm start` de novo (dentro de `src/`). O número de rodadas acompanha a quantidade de categorias.

A **ordem** das categorias em `labels.json` precisa ser a mesma do treino. O script já gera o arquivo na ordem certa, então não edite à mão.

## Estrutura do repositório

```
.
├── .github/                     # modelos de issue e workflows do GitHub
├── docs/                        # documentação do projeto
├── presentation/                # materiais da apresentação
├── src/                         # código do jogo
│   ├── public/
│   │   ├── assets/
│   │   │   ├── models/          # modelo treinado (model.json + pesos)
│   │   │   └── sounds/          # efeitos sonoros
│   │   ├── mediapipe/           # rastreamento de mão (arquivos locais)
│   │   └── index.html
│   ├── src/
│   │   ├── components/SketchGame/
│   │   │   ├── components/      # canvas, câmera, cartões de pergunta e resposta
│   │   │   ├── hooks/           # rodadas, timer, desenho no ar, decisão da rodada
│   │   │   ├── providers/       # contexto do jogo
│   │   │   ├── utils/           # pré-processamento do desenho, rastreador de mão
│   │   │   └── SketchGame.config.js   # tempo, mensagens e categorias
│   │   ├── views/               # telas: início, jogo e resultado
│   │   └── labels.json          # nomes das categorias (mesma ordem do modelo)
│   ├── treino/
│   │   ├── train_quickdraw.py   # treina e exporta o modelo
│   │   └── requirements.txt
│   ├── imgs/                    # prints usados neste README
│   ├── video/                   # vídeo demonstrativo (demonstracao.mp4)
│   ├── package.json
│   └── README.md
└── README.md
```

## Problemas comuns

| Problema | O que fazer |
|---|---|
| `npm install` diz que não encontrou o `package.json` | Você está na raiz do repositório. Entre na pasta com `cd src`. |
| `'cross-env' não é reconhecido` | Falta instalar as dependências. Rode `npm install` dentro de `src/`. |
| `npm install` falha com `ERESOLVE` | Use `npm install --legacy-peer-deps`. |
| Erro estranho de módulo ausente (por exemplo `isexe`) | Apague a pasta `src/node_modules` e rode `npm install` de novo. |
| Fica em "Iniciando a câmera..." | Permita a câmera no navegador. Sem câmera, use o mouse. |
| Mostra categorias antigas ou não carrega o modelo | Atualize com **Ctrl+Shift+R** para limpar o cache. |
| `pip install` não acha o TensorFlow | Use o Python 3.12 no ambiente virtual do treino. |

Máquina testada: Lab 5, sala 1199.

## Retorno do Feedback

### Como incluir outro padrão de imagem, mesmo que ele não esteja no dataset

Os nomes exibidos no jogo ficam em `src/src/labels.json`. Os pesos e as classes reconhecidas ficam em `src/public/assets/models/model.json`.

A comparação é feita pelo índice, em `useRoundDecider.js`:

```js
labels[prediction[0]] === currentLabel
```

Ou seja, a posição de cada nome em `labels.json` precisa corresponder ao índice da mesma classe na saída do modelo. O modelo atual tem uma saída com **7 unidades** (`Dense(7)`), uma para cada categoria, com índices de 0 a 6. Por isso **não basta adicionar um nome ao JSON**: o modelo não tem uma oitava saída para ele.

**Para incluir uma categoria que existe no Quick, Draw!:**

1. Adicione a categoria na lista `CATEGORIES` de `src/treino/train_quickdraw.py`.
2. Treine de novo (veja [Treinar de novo ou trocar as categorias](#treinar-de-novo-ou-trocar-as-categorias)).
3. Copie `model.json`, `group1-shard1of1` e `labels.json` gerados para as pastas do jogo.

O script gera o `labels.json` já na ordem certa e o número de rodadas se ajusta sozinho.

**Para incluir uma categoria que não existe no Quick, Draw!:**

1. Reunir muitos desenhos da nova categoria, no mesmo estilo (traço preto em fundo branco).
2. Adaptar o script de treino para ler essas imagens junto com as do Quick, Draw!.
3. Treinar o modelo com entrada de 28×28 pixels e uma saída por categoria.
4. Substituir os arquivos em `src/public/assets/models/` e atualizar `labels.json`, mantendo exatamente a ordem das classes do treino.

O vetor `labels` e a saída do modelo precisam ter sempre o mesmo tamanho.

---

### De onde vêm as imagens?

- **Durante o jogo:** o jogador desenha no canvas (`Canvas.js`). Ao fim da rodada, o desenho é reduzido para 28×28 pixels em tons de cinza, normalizado e enviado ao modelo (veja [Como o modelo foi treinado](#como-o-modelo-foi-treinado)).
- **Durante o treinamento:** o modelo foi treinado com desenhos do conjunto de dados Google Quick, Draw!, redesenhados pelo script `src/treino/train_quickdraw.py` no mesmo formato usado pelo jogo.

Portanto:

- O programa não baixa uma imagem pronta para cada pergunta. Ele mostra apenas o nome da categoria.
- O jogador cria a imagem desenhando.
- O desenho é classificado pelo modelo treinado.
- Para uma categoria nova, é preciso treinar o modelo de novo com desenhos dessa categoria.

---

### Qual variável define a precisão mínima dos desenhos?

Não existe uma variável que controle diretamente o quanto o desenho precisa ser preciso.

Em `useRoundDecider.js`, o jogo usa apenas a classe com maior probabilidade:

```js
tf.argMax(prediction)
```

Depois, essa classe é comparada com a categoria pedida:

```js
if (labels[prediction[0]] === currentLabel)
```

Ou seja:

- Não há limite (threshold) mínimo de confiança.
- Mesmo uma previsão com probabilidade baixa é aceita, desde que seja a maior entre as categorias.
- A precisão depende principalmente da qualidade do desenho e do modelo treinado.

## Gesto para trocar de rodada

### Motivação
Antes, ao terminar o desenho antes do fim do tempo, era preciso tirar a mão do ar e apertar o botão **"Próxima →"** com o mouse. Isso quebrava a ideia de jogar só com a webcam. Por sugestão do professor, foi adicionado um gesto que faz essa troca de rodada sem tocar no mouse.

### Como funciona
- **Detecção** (`utils/gestures.js`): o joinha é reconhecido a partir dos 21 pontos da mão do MediaPipe Hands. Os quatro dedos precisam estar fechados e o polegar esticado, apontando para cima (até ~45° de inclinação) e acima das pontas dos outros dedos. Isso evita confundir com o punho fechado ou com os gestos de desenhar e mover.
- **Tempo de espera** (`hooks/useAirDrawing.js`): o gesto só dispara depois de 1 segundo contínuo, para evitar acionamentos acidentais. A constante é `NEXT_MS`.
- **Disparo único**: depois de acionado, o gesto precisa ser desfeito antes de valer de novo. Sem isso, continuar com o joinha levantado pularia também a rodada seguinte.
- **Integração** (`GameRound.js`): o gesto chama o mesmo `roundDecider` do botão "Próxima →", então a pontuação, o placar e os sons são idênticos.

### Arquivos alterados
| Arquivo | Mudança |
|---|---|
| `utils/gestures.js` | novo: função `isThumbsUp` |
| `hooks/useAirDrawing.js` | contagem de 1s, barra de progresso e trava de disparo único |
| `components/GameRound/GameRound.js` | liga o gesto ao `roundDecider` |
| `components/AirCam/AirCam.js` | legenda de gestos com o joinha |

