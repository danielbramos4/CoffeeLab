
import { CoffeeShop } from "./singleton/CoffeeShop.js";
import { DrinkFactory } from "./factory/DrinkFactory.js";

import { ChocolateDecorator } from "./decorator/ChocolateDecorator.js";
import { ChantillyDecorator } from "./decorator/ChantillyDecorator.js";
import { CaramelDecorator } from "./decorator/CaramelDecorator.js";

import { NormalPriceStrategy } from "./strategy/NormalPriceStrategy.js";
import { LoyaltyDiscountStrategy } from "./strategy/LoyaltyDiscountStrategy.js";
import { HappyHourStrategy } from "./strategy/HappyHourStrategy.js";
import { DiscountContext } from "./strategy/DiscountContext.js";

import { Order } from "./state/Order.js";

// ========================================
// INICIALIZAÇÃO
// ========================================

const coffeeShop = CoffeeShop.getInstance();
const drinkFactory = new DrinkFactory();

console.log("CoffeeLab iniciado com sucesso!");

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function formatCurrency(value) {
    return (value / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function checkTest(description, condition) {
    if (!condition) {
        console.error(`FALHOU: ${description}`);
        throw new Error(`Falha no teste: ${description}`);
    }

    console.log(`PASSOU: ${description}`);
}

function expectError(description, action) {
    try {
        action();
    } catch (error) {
        console.log(`PASSOU: ${description}`);
        console.log("Erro tratado:", error.message);
        return;
    }

    throw new Error(`FALHOU: ${description}`);
}

// ========================================
// 1. TESTE DO SINGLETON
// ========================================

console.group("1. TESTE DO SINGLETON");

const cafeteria1 = CoffeeShop.getInstance();
const cafeteria2 = CoffeeShop.getInstance();

checkTest(
    "Mesma instância",
    cafeteria1 === cafeteria2
);

checkTest(
    "Mesmo objeto utilizando new",
    cafeteria1 === new CoffeeShop()
);

console.log("Indicadores iniciais:");
console.table(coffeeShop.getDashboardData());

// Criação de um pedido
const orderId = cafeteria1.createOrder();

checkTest(
    "Pedido criado com sucesso",
    cafeteria2.getPendingOrders() === 1
);

// Finalização da venda
cafeteria2.completeSale({
    id: orderId,
    description: "Cappuccino + Chocolate",
    discount: 0,
    total: 1100
});

checkTest(
    "Faturamento atualizado",
    cafeteria1.getTotalRevenue() === 1100
);

checkTest(
    "Venda registrada",
    cafeteria1.getTotalSales() === 1
);

// Histórico de vendas
console.table(coffeeShop.getSalesHistory());

// Cancelamento de um pedido
const secondOrderId = cafeteria1.createOrder();

cafeteria2.cancelOrder(secondOrderId);

checkTest(
    "Pedido cancelado corretamente",
    coffeeShop.getPendingOrders() === 0
);

console.table(coffeeShop.getDashboardData());

console.groupEnd();

// ========================================
// 2. TESTE DO FACTORY
// ========================================

console.group("2. TESTE DO FACTORY");

const drinks = drinkFactory.getAvailableDrinks();

console.table(
    drinks.map(drink => ({
        Tipo: drink.getType(),
        Nome: drink.getName(),
        Descricao: drink.getDescription(),
        Preco: formatCurrency(drink.getPrice())
    }))
);

checkTest(
    "Quatro bebidas disponíveis",
    drinks.length === 4
);

const cappuccino = drinkFactory.createDrink("cappuccino");

checkTest(
    "Cappuccino criado corretamente",
    cappuccino.getName() === "Cappuccino"
);

checkTest(
    "Preço correto do Cappuccino",
    cappuccino.getPrice() === 900
);

console.log("Imagem:", cappuccino.getImage());

const espresso1 = drinkFactory.createDrink("espresso");
const espresso2 = drinkFactory.createDrink("espresso");

checkTest(
    "Objetos independentes",
    espresso1 !== espresso2
);

expectError(
    "Tratamento de bebida inválida",
    () => drinkFactory.createDrink("refrigerante")
);

console.groupEnd();

// ========================================
// 3. TESTE DO DECORATOR
// ========================================

console.group("3. TESTE DO DECORATOR");

const originalDrink = drinkFactory.createDrink("cappuccino");

const chocolateDrink = new ChocolateDecorator(originalDrink);

const chantillyDrink = new ChantillyDecorator(chocolateDrink);

const caramelDrink = new CaramelDecorator(chantillyDrink);

console.table(
    [
        originalDrink,
        chocolateDrink,
        chantillyDrink,
        caramelDrink
    ].map(drink => ({
        Bebida: drink.getName(),
        Preco: formatCurrency(drink.getPrice())
    }))
);

checkTest(
    "Chocolate adicionando 200 centavos",
    chocolateDrink.getPrice() === 1100
);

checkTest(
    "Chantilly adicionando 300 centavos",
    chantillyDrink.getPrice() === 1400
);

checkTest(
    "Caramelo adicionando 250 centavos",
    caramelDrink.getPrice() === 1650
);

checkTest(
    "Nome original preservado",
    originalDrink.getName() === "Cappuccino"
);

checkTest(
    "Preço original preservado",
    originalDrink.getPrice() === 900
);

checkTest(
    "Imagem original preservada",
    caramelDrink.getImage() === originalDrink.getImage()
);

checkTest(
    "Tipo original preservado",
    caramelDrink.getType() === originalDrink.getType()
);

const decoratedEspresso = new CaramelDecorator(
    new ChocolateDecorator(
        drinkFactory.createDrink("espresso")
    )
);

checkTest(
    "Decorator funcionando com Espresso",
    decoratedEspresso.getPrice() === 950
);

console.groupEnd();

// ========================================
// 4. TESTE DO STRATEGY
// ========================================

console.group("4. TESTE DO STRATEGY");

const normalStrategy = new NormalPriceStrategy();
const loyaltyStrategy = new LoyaltyDiscountStrategy();
const happyHourStrategy = new HappyHourStrategy();

const discountContext = new DiscountContext(normalStrategy);

const subtotal = caramelDrink.getPrice();

// Preço normal
discountContext.setStrategy(normalStrategy);

const normalResult = discountContext.calculate(subtotal);

checkTest(
    "Preço normal correto",
    normalResult.total === 1650
);

// Cliente fidelidade
discountContext.setStrategy(loyaltyStrategy);

const loyaltyResult = discountContext.calculate(subtotal);

checkTest(
    "Desconto de fidelidade correto",
    loyaltyResult.discount === 165 &&
    loyaltyResult.total === 1485
);

// Happy Hour
discountContext.setStrategy(happyHourStrategy);

const happyHourResult = discountContext.calculate(subtotal);

checkTest(
    "Desconto Happy Hour correto",
    happyHourResult.discount === 330 &&
    happyHourResult.total === 1320
);

console.table(
    [
        normalResult,
        loyaltyResult,
        happyHourResult
    ].map(result => ({
        Estrategia: result.strategy,
        Percentual: `${result.percentage}%`,
        Subtotal: formatCurrency(result.subtotal),
        Desconto: formatCurrency(result.discount),
        Total: formatCurrency(result.total)
    }))
);

discountContext.setStrategy(normalStrategy);
discountContext.setStrategy(happyHourStrategy);

checkTest(
    "Troca dinâmica de estratégia",
    discountContext.getDiscountPercentage() === 20
);

checkTest(
    "Subtotal original preservado",
    caramelDrink.getPrice() === 1650
);

expectError(
    "Tratamento de estratégia inválida",
    () => discountContext.setStrategy(null)
);

expectError(
    "Tratamento de subtotal inválido",
    () => discountContext.calculate(-100)
);

discountContext.setStrategy(loyaltyStrategy);

const roundingResult = discountContext.calculate(755);

checkTest(
    "Arredondamento monetário correto",
    roundingResult.discount === 76 &&
    roundingResult.total === 679
);

// Retorna para Happy Hour
discountContext.setStrategy(happyHourStrategy);

console.groupEnd();

// ========================================
// 5. TESTE DO STATE
// ========================================

console.group("5. TESTE DO STATE");

// Criação de uma bebida pela Factory
let stateDrink = drinkFactory.createDrink("cappuccino");

// Personalização pelo Decorator
stateDrink = new ChocolateDecorator(stateDrink);
stateDrink = new ChantillyDecorator(stateDrink);
stateDrink = new CaramelDecorator(stateDrink);

// Cálculo do desconto pelo Strategy
const orderPricing = discountContext.calculate(
    stateDrink.getPrice()
);

// Registro do pedido no Singleton
const stateOrderId = coffeeShop.createOrder();

// Criação do pedido com State
const order = new Order(
    stateOrderId,
    stateDrink,
    orderPricing
);

// ----------------------------------------
// Estado inicial: Aguardando
// ----------------------------------------

console.log("=== ESTADO INICIAL ===");

console.table(order.getSummary());

checkTest(
    "Estado inicial aguardando",
    order.getStatus() === "waiting"
);

console.log(
    "Ações permitidas:",
    order.getAllowedActions()
);

expectError(
    "Impedir finalização antes do preparo",
    () => order.finish()
);

expectError(
    "Impedir registro de venda antes da entrega",
    () => order.getSaleData()
);

// ----------------------------------------
// Estado: Em preparação
// ----------------------------------------

console.log("=== PREPARANDO PEDIDO ===");

order.prepare();

checkTest(
    "Pedido em preparação",
    order.getStatus() === "preparing"
);

console.log("Estado atual:", order.getStatusLabel());

console.log(
    "Ações permitidas:",
    order.getAllowedActions()
);

expectError(
    "Impedir preparação duplicada",
    () => order.prepare()
);

expectError(
    "Impedir finalização durante o preparo",
    () => order.finish()
);

// ----------------------------------------
// Estado: Pronto
// ----------------------------------------

console.log("=== PEDIDO PRONTO ===");

order.markReady();

checkTest(
    "Pedido marcado como pronto",
    order.getStatus() === "ready"
);

console.log("Estado atual:", order.getStatusLabel());

console.log(
    "Ações permitidas:",
    order.getAllowedActions()
);

// ----------------------------------------
// Estado: Entregue
// ----------------------------------------

console.log("=== FINALIZANDO PEDIDO ===");

order.finish();

checkTest(
    "Pedido entregue",
    order.getStatus() === "delivered"
);

// Registro financeiro da venda
coffeeShop.completeSale(order.getSaleData());

checkTest(
    "Venda registrada no Singleton",
    coffeeShop.getTotalSales() === 2
);

checkTest(
    "Faturamento total correto",
    coffeeShop.getTotalRevenue() === 2420
);

checkTest(
    "Nenhum pedido pendente",
    coffeeShop.getPendingOrders() === 0
);

checkTest(
    "Pedido entregue sem novas ações",
    order.getAllowedActions().length === 0
);

expectError(
    "Impedir cancelamento de pedido entregue",
    () => order.cancel()
);

expectError(
    "Impedir finalização duplicada",
    () => order.finish()
);

expectError(
    "Impedir registro duplicado da venda",
    () => coffeeShop.completeSale(order.getSaleData())
);

console.table(order.getSummary());

// ----------------------------------------
// Teste de cancelamento
// ----------------------------------------

console.log("=== TESTE DE CANCELAMENTO ===");

const cancelledDrink = drinkFactory.createDrink("espresso");

const cancelledPricing = normalStrategy.calculateTotal(
    cancelledDrink.getPrice()
);

const normalContext = new DiscountContext(normalStrategy);

const cancelledOrderId = coffeeShop.createOrder();

const cancelledOrder = new Order(
    cancelledOrderId,
    cancelledDrink,
    normalContext.calculate(cancelledDrink.getPrice())
);

cancelledOrder.prepare();

cancelledOrder.cancel();

coffeeShop.cancelOrder(cancelledOrderId);

checkTest(
    "Pedido cancelado corretamente",
    cancelledOrder.getStatus() === "cancelled"
);

checkTest(
    "Valor do pedido cancelado preservado",
    cancelledOrder.getPricing().total === cancelledPricing
);

checkTest(
    "Pedido cancelado não altera o faturamento",
    coffeeShop.getTotalRevenue() === 2420
);

checkTest(
    "Cancelamento remove pedido pendente",
    coffeeShop.getPendingOrders() === 0
);

expectError(
    "Impedir preparação de pedido cancelado",
    () => cancelledOrder.prepare()
);

expectError(
    "Impedir finalização de pedido cancelado",
    () => cancelledOrder.finish()
);

expectError(
    "Impedir venda de pedido cancelado",
    () => cancelledOrder.getSaleData()
);

console.table(cancelledOrder.getSummary());

console.groupEnd();

// ========================================
// RESULTADOS FINAIS
// ========================================

console.group("RESULTADOS FINAIS");

console.table({
    Faturamento: formatCurrency(
        coffeeShop.getTotalRevenue()
    ),
    Vendas: coffeeShop.getTotalSales(),
    PedidosPendentes: coffeeShop.getPendingOrders()
});

console.table(
    coffeeShop.getSalesHistory().map(sale => ({
        Pedido: sale.id,
        Bebida: sale.description,
        Desconto: formatCurrency(sale.discount),
        Total: formatCurrency(sale.total),
        Status: sale.status
    }))
);

console.log("Todos os testes foram concluídos com sucesso!");

console.groupEnd();
