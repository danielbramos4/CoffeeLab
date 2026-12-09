
# ☕ CoffeeLab — Coffee Shop Simulator

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Design Patterns](https://img.shields.io/badge/Design_Patterns-9-795548?style=for-the-badge)
![LocalStorage](https://img.shields.io/badge/LocalStorage-Enabled-388E3C?style=for-the-badge)


## 🌐 Demonstração online

A aplicação está disponível publicamente através
do GitHub Pages.

[![Acessar aplicação](https://img.shields.io/badge/Acessar-CoffeeLab-795548?style=for-the-badge&logo=github)](https://danielbramos4.github.io/CoffeeLab/)

[![Testes automatizados](https://img.shields.io/badge/Executar-Testes-388E3C?style=for-the-badge)](https://danielbramos4.github.io/CoffeeLab/tests/)

- **Aplicação:** https://danielbramos4.github.io/CoffeeLab/
- **Repositório:** https://github.com/danielbramos4/CoffeeLab
- **Testes:** https://danielbramos4.github.io/CoffeeLab/tests/


## 📋 Sobre o projeto

O **CoffeeLab** é uma aplicação web de página única
(Single Page Application) que simula o gerenciamento
de uma cafeteria.

A aplicação permite selecionar bebidas, personalizar
pedidos com ingredientes adicionais, aplicar estratégias
de desconto, acompanhar o ciclo de preparação e registrar
vendas.

O projeto foi desenvolvido com foco na aplicação prática
de nove padrões de projeto, utilizando JavaScript
orientado a objetos, modularização, encapsulamento,
herança, composição e polimorfismo.

Toda a aplicação funciona diretamente no navegador,
sem necessidade de um servidor back-end ou banco de
dados externo.

## 🎯 Objetivos

- Aplicar nove padrões de projeto em um cenário prático.
- Desenvolver uma arquitetura modular e organizada.
- Reduzir o acoplamento entre os componentes.
- Separar a interface das regras de negócio.
- Implementar funcionalidades reutilizáveis.
- Validar as regras de negócio com testes automatizados.
- Desenvolver uma interface responsiva e interativa.

## 🚀 Funcionalidades

### Gerenciamento de pedidos

- Seleção de bebidas.
- Personalização com ingredientes adicionais.
- Cálculo automático dos preços.
- Aplicação de descontos.
- Preparação de pedidos.
- Controle dos estados do pedido.
- Finalização de vendas.
- Cancelamento de pedidos.
- Reversão das etapas de preparação.
- Criação de novos pedidos.

### Dashboard

- Faturamento total.
- Quantidade de vendas realizadas.
- Quantidade de pedidos pendentes.
- Histórico de vendas.

### Experiência do usuário

- Interface responsiva.
- Fotografias das bebidas.
- Destaque visual do produto selecionado.
- Atualização automática dos valores.
- Notificações visuais e sonoras.
- Controle de notificações sonoras.

### Persistência

- Armazenamento local utilizando LocalStorage.
- Recuperação do histórico de vendas.
- Preservação do faturamento.
- Numeração sequencial dos pedidos.
- Persistência da preferência de som.

## ☕ Cardápio

| Bebida | Preço |
|--------|-------|
| Espresso | R$ 5,00 |
| Cappuccino | R$ 9,00 |
| Latte | R$ 10,00 |
| Mocha | R$ 12,00 |

### Ingredientes adicionais

| Ingrediente | Acréscimo |
|-------------|-----------|
| Chocolate | R$ 2,00 |
| Chantilly | R$ 3,00 |
| Caramelo | R$ 2,50 |

### Estratégias de desconto

| Estratégia | Desconto |
|------------|----------|
| Preço normal | 0% |
| Cliente fidelidade | 10% |
| Happy Hour | 20% |

Os valores monetários são armazenados em centavos
para reduzir problemas de precisão nos cálculos.

## 🧩 Padrões de projeto

O CoffeeLab utiliza nove padrões e técnicas de projeto,
aplicados de maneira integrada às funcionalidades
do sistema.

| Padrão | Categoria | Classe principal |
|--------|-----------|-----------------|
| Singleton | Criacional | CoffeeShop |
| Facade | Estrutural | CoffeeShopFacade |
| Observer | Comportamental | CoffeeShopFacade / Observers |
| Command | Comportamental | CommandManager |
| Factory | Criacional | DrinkFactory |
| Strategy | Comportamental | DiscountContext |
| Decorator | Estrutural | DrinkDecorator |
| State | Comportamental | OrderState |
| Dependency Injection | Técnica arquitetural | DependencyContainer |

### 1. Singleton

Garante a existência de uma única instância da
classe CoffeeShop durante a execução da aplicação.

Essa instância centraliza:

- Faturamento.
- Histórico de vendas.
- Pedidos pendentes.
- Numeração dos pedidos.

```javascript
const coffeeShop = CoffeeShop.getInstance(storage);
```

Localização: `js/singleton/`

### 2. Facade

A classe CoffeeShopFacade fornece um ponto único
de acesso às funcionalidades do sistema.

Todos os eventos dos botões da interface são
encaminhados para a fachada, que coordena os comandos
e notifica os observadores.

```javascript
facade.selectDrink("cappuccino");
facade.setExtra("chocolate", true);
facade.prepareOrder();
```

Localização: `js/facade/`

### 3. Observer

Permite que os componentes interessados sejam
notificados automaticamente sobre alterações
no sistema.

Os principais observadores são:

- OrderPreviewView.
- OrderLifecycleView.
- NotificationObserver.

Esses componentes atualizam o resumo do pedido,
o dashboard, o histórico, os estados e as
notificações visuais e sonoras.

```javascript
facade.subscribe(orderPreviewView);
facade.subscribe(orderLifecycleView);
facade.subscribe(notificationObserver);
```

Localização: `js/observer/` e `js/facade/`

### 4. Command

Encapsula as ações do usuário em classes independentes.

O CommandManager executa os comandos e mantém
uma pilha das ações reversíveis.

Principais comandos:

- SelectDrinkCommand.
- SetExtraCommand.
- SetDiscountCommand.
- PrepareOrderCommand.
- MarkReadyCommand.
- FinishOrderCommand.
- CancelOrderCommand.
- NewOrderCommand.
- ToggleSoundCommand.
- UndoCommand.

```javascript
commandManager.execute(
    new PrepareOrderCommand(workflow),
    { reversible: true }
);

commandManager.undo();
```

Localização: `js/command/`

### 5. Factory

Centraliza a criação das diferentes bebidas
disponíveis no cardápio.

A DrinkFactory utiliza uma Simple Factory para
criar instâncias das classes:

- Espresso.
- Cappuccino.
- Latte.
- Mocha.

```javascript
const factory = new DrinkFactory();

const drink = factory.createDrink("cappuccino");
```

Localização: `js/factory/`

### 6. Strategy

Permite substituir dinamicamente a política
de desconto aplicada ao pedido.

Estratégias disponíveis:

- NormalPriceStrategy.
- LoyaltyDiscountStrategy.
- HappyHourStrategy.

```javascript
const context = new DiscountContext(
    new NormalPriceStrategy()
);

context.setStrategy(new HappyHourStrategy());

const result = context.calculate(1650);
```

Localização: `js/strategy/`

### 7. Decorator

Permite adicionar características às bebidas
dinamicamente, sem modificar suas classes originais.

Cada ingrediente adicional possui uma classe
decoradora independente.

```javascript
let drink = factory.createDrink("cappuccino");

drink = new ChocolateDecorator(drink);
drink = new ChantillyDecorator(drink);

console.log(drink.getPrice());
```

Localização: `js/decorator/`

### 8. State

Controla o comportamento do pedido conforme
seu estado atual.

Cada estado determina quais operações podem
ser realizadas.

Estados disponíveis:

- WaitingState.
- PreparingState.
- ReadyState.
- DeliveredState.
- CancelledState.

```mermaid
stateDiagram-v2
    [*] --> Aguardando
    Aguardando --> Preparando: Preparar
    Preparando --> Pronto: Marcar pronto
    Pronto --> Entregue: Finalizar
    Aguardando --> Cancelado: Cancelar
    Preparando --> Cancelado: Cancelar
    Pronto --> Cancelado: Cancelar
    Pronto --> Preparando: Desfazer
    Preparando --> Aguardando: Desfazer
    Entregue --> [*]
    Cancelado --> [*]
```

Localização: `js/state/`

### 9. Dependency Injection

As dependências são fornecidas externamente
por meio dos construtores das classes.

O DependencyContainer funciona como a raiz
de composição da aplicação, centralizando
a criação e configuração dos componentes.

```javascript
const facade = DependencyContainer.createApplication(
    document,
    storage
);
```

Essa abordagem facilita a substituição de
implementações e a execução de testes isolados.

Localização: `js/injection/`

## 🏗️ Arquitetura

A aplicação foi organizada em módulos, separando
as responsabilidades de apresentação, regras
de negócio, criação de objetos e persistência.

```mermaid
flowchart TD
    A[Interface HTML] --> B[main.js]

    B --> C[DependencyContainer]
    B --> D[CoffeeShopFacade]

    C -. Injeta dependências .-> D

    D --> E[CommandManager]
    D --> F[Observer]

    E --> G[OrderWorkflow]

    G --> H[CoffeeShop - Singleton]
    G --> I[OrderPreview]
    G --> J[Order - State]

    I --> K[DrinkFactory]
    I --> L[DrinkDecorator]
    I --> M[DiscountContext]

    H --> N[LocalStorageRepository]

    F --> O[OrderPreviewView]
    F --> P[OrderLifecycleView]
    F --> Q[NotificationObserver]
```

## 📁 Estrutura do projeto

```text
CoffeeLab/
├── assets/
│   ├── images/
│   └── sounds/
├── css/
│   └── style.css
├── js/
│   ├── singleton/
│   ├── facade/
│   ├── observer/
│   ├── command/
│   ├── factory/
│   ├── strategy/
│   ├── decorator/
│   ├── state/
│   ├── injection/
│   ├── storage/
│   ├── tests-etapa7.js
│   └── main.js
├── tests/
│   ├── index.html
│   └── coffeelab.test.js
├── index.html
├── README.md
└── .gitignore
```

## 🛠️ Tecnologias utilizadas

- HTML5.
- CSS3.
- JavaScript ES6+.
- JavaScript Modules.
- Programação Orientada a Objetos.
- LocalStorage API.
- Web Audio API.
- DOM API.
- Mermaid.
- Git e GitHub.

## ⚙️ Como executar localmente

### Pré-requisitos

- Navegador atualizado.
- Python 3 ou outro servidor HTTP local.
- Git (opcional, para clonar o repositório).

### Executando a aplicação

Abra o terminal na pasta raiz do projeto.

Execute:

```bash
python -m http.server 5500 --bind 127.0.0.1
```

Acesse no navegador:

http://127.0.0.1:5500/

Também é possível executar o projeto utilizando
a extensão Live Server do Visual Studio Code.

Não é necessário instalar dependências externas.

## 🧪 Testes automatizados

O CoffeeLab possui uma suíte com 18 cenários
de testes automatizados.

Os testes abrangem:

- Instância única do Singleton.
- Criação das bebidas.
- Composição dos decoradores.
- Estratégias de desconto.
- Arredondamento monetário.
- Transições de estado.
- Inscrição e notificação de observadores.
- Execução e reversão de comandos.
- Integração da Facade.
- Cancelamento de pedidos.
- Prevenção de vendas duplicadas.
- Persistência de dados.
- Injeção de dependências.
- Integração com a interface HTML.

Com o servidor local em execução, acesse:

http://127.0.0.1:5500/tests/

Os testes utilizam um mecanismo de armazenamento
simulado, evitando alterações nos dados reais
do aplicativo.

## 🔄 Fluxo de funcionamento

1. O usuário seleciona uma bebida.
2. A Factory cria o objeto correspondente.
3. Os Decorators adicionam os ingredientes.
4. O Strategy calcula o desconto.
5. A Facade encaminha as operações.
6. O CommandManager executa os comandos.
7. O State controla as transições do pedido.
8. O Singleton registra a venda concluída.
9. O Observer atualiza a interface.
10. O LocalStorage preserva os dados.

O DependencyContainer organiza a criação e
a injeção das dependências durante a inicialização.

## 📐 Princípios de desenvolvimento

- Separação de responsabilidades.
- Encapsulamento.
- Modularização.
- Baixo acoplamento.
- Reutilização de componentes.
- Composição de objetos.
- Injeção de dependências.
- Tratamento de exceções.
- Validação de regras de negócio.

## 💾 Armazenamento de dados

A persistência é realizada utilizando LocalStorage.

As informações são armazenadas nas seguintes chaves:

- `coffeelab:shop`
- `coffeelab:sound`

Os dados permanecem armazenados no navegador
mesmo após o fechamento ou recarregamento da página,
desde que o armazenamento local esteja disponível.

## ⚠️ Limitações conhecidas

Por se tratar de uma aplicação acadêmica:

- Não possui autenticação de usuários.
- Não utiliza banco de dados externo.
- Permite um pedido ativo por vez.
- Pedidos em andamento não são restaurados.
- Os dados não são sincronizados entre dispositivos
  ou abas do navegador.
- Vendas finalizadas não podem ser desfeitas.
- A estratégia Happy Hour é selecionada manualmente.
- Não processa pagamentos reais.

## 🔮 Melhorias futuras

- Controle de estoque.
- Cadastro de novos produtos.
- Autenticação de usuários.
- Integração com uma API REST.
- Banco de dados PostgreSQL.
- Relatórios financeiros.
- Exportação do histórico de vendas.
- Gerenciamento de múltiplos pedidos.
- Pipeline de testes automatizados com GitHub Actions.

## 🎓 Contexto acadêmico

Projeto individual desenvolvido para a atividade
acadêmica de Padrões de Projeto do curso de
Análise e Desenvolvimento de Sistemas (ADS).

O objetivo é demonstrar a aplicação integrada
de nove padrões e técnicas de projeto em uma
aplicação web interativa.

## 👨‍💻 Autor

**Daniel Barbosa Ramos**

- Estudante de Análise e Desenvolvimento de Sistemas.
- Instituto Federal da Paraíba — IFPB.
- GitHub: https://github.com/danielbramos4

---

Desenvolvido para fins acadêmicos e aprendizado
de arquitetura e padrões de projeto.
