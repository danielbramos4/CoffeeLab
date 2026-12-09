
import { DrinkFactory } from "../js/factory/DrinkFactory.js";

import { ChocolateDecorator } from "../js/decorator/ChocolateDecorator.js";
import { ChantillyDecorator } from "../js/decorator/ChantillyDecorator.js";
import { CaramelDecorator } from "../js/decorator/CaramelDecorator.js";

import { NormalPriceStrategy } from "../js/strategy/NormalPriceStrategy.js";
import { LoyaltyDiscountStrategy } from "../js/strategy/LoyaltyDiscountStrategy.js";
import { HappyHourStrategy } from "../js/strategy/HappyHourStrategy.js";
import { DiscountContext } from "../js/strategy/DiscountContext.js";

import { Order } from "../js/state/Order.js";
import { OrderWorkflow } from "../js/state/OrderWorkflow.js";

import { OrderPreview } from "../js/observer/OrderPreview.js";

import { CommandManager } from "../js/command/CommandManager.js";

import { CoffeeShopFacade } from "../js/facade/CoffeeShopFacade.js";

import { LocalStorageRepository } from "../js/storage/LocalStorageRepository.js";

import { DependencyContainer } from "../js/injection/DependencyContainer.js";

// ========================================
// CONFIGURAÇÃO DOS TESTES
// ========================================

let passed = 0;
let failed = 0;
let moduleCounter = 0;

const results = document.getElementById("results");

// ========================================
// FUNÇÕES DE VALIDAÇÃO
// ========================================

function assertEqual(actual, expected) {

    if (!Object.is(actual, expected)) {

        throw new Error(
            `Esperado: ${expected} | Recebido: ${actual}`
        );
    }
}

function assertThrows(action) {

    try {
        action();
    } catch {
        return;
    }

    throw new Error(
        "A operação deveria lançar um erro."
    );
}

async function test(name, action) {

    const result = document.createElement("article");

    try {

        await action();

        passed++;

        result.className = "test success";

        result.textContent = `✓ ${name}`;

        console.log(`PASSOU: ${name}`);

    } catch (error) {

        failed++;

        result.className = "test error";

        result.textContent = `✗ ${name}`;

        const details = document.createElement("p");

        details.textContent = error.message;

        result.appendChild(details);

        console.error(`FALHOU: ${name}`, error);
    }

    results.appendChild(result);

    document.getElementById("total").textContent =
        passed + failed;

    document.getElementById("passed").textContent =
        passed;

    document.getElementById("failed").textContent =
        failed;
}

// ========================================
// ARMAZENAMENTO SIMULADO
// ========================================

function createMemoryStorage() {

    const data = new Map();

    const memoryStorage = {

        getItem(key) {
            return data.get(key) ?? null;
        },

        setItem(key, value) {
            data.set(key, String(value));
        },

        removeItem(key) {
            data.delete(key);
        }
    };

    return new LocalStorageRepository(
        () => memoryStorage,
        "coffeelab-test"
    );
}

// ========================================
// ISOLAMENTO DO SINGLETON
// ========================================

async function createFreshCoffeeShop(storage) {

    const moduleURL = new URL(
        "../js/singleton/CoffeeShop.js",
        import.meta.url
    );

    // Cada URL distinta carrega um módulo independente.
    // Isso permite simular uma nova inicialização.
    moduleURL.searchParams.set(
        "test",
        String(++moduleCounter)
    );

    const { CoffeeShop } = await import(moduleURL.href);

    return {
        CoffeeShop,
        coffeeShop: CoffeeShop.getInstance(storage)
    };
}

// ========================================
// AMBIENTE DE TESTES
// ========================================

async function createEnvironment(
    storage = createMemoryStorage()
) {

    const { coffeeShop } =
        await createFreshCoffeeShop(storage);

    const drinkFactory = new DrinkFactory();

    const decorators = new Map([
        ["chocolate", ChocolateDecorator],
        ["chantilly", ChantillyDecorator],
        ["caramelo", CaramelDecorator]
    ]);

    const normalStrategy = new NormalPriceStrategy();

    const strategies = new Map([
        ["normal", normalStrategy],
        ["loyalty", new LoyaltyDiscountStrategy()],
        ["happy-hour", new HappyHourStrategy()]
    ]);

    const discountContext = new DiscountContext(
        normalStrategy
    );

    const orderPreview = new OrderPreview(
        drinkFactory,
        discountContext,
        decorators,
        strategies
    );

    const workflow = new OrderWorkflow(
        coffeeShop,
        orderPreview,
        storage
    );

    const commandManager = new CommandManager();

    const facade = new CoffeeShopFacade(
        workflow,
        commandManager
    );

    return {
        storage,
        coffeeShop,
        drinkFactory,
        discountContext,
        orderPreview,
        workflow,
        commandManager,
        facade
    };
}

// ========================================
// EXECUÇÃO DOS TESTES
// ========================================

async function runTests() {

    // 01 — Singleton

    await test("Singleton: instância única", async () => {

        const { CoffeeShop, coffeeShop } =
            await createFreshCoffeeShop(
                createMemoryStorage()
            );

        assertEqual(
            coffeeShop,
            CoffeeShop.getInstance()
        );

        assertEqual(
            coffeeShop,
            new CoffeeShop()
        );
    });

    // 02 — Factory

    await test("Factory: criação das quatro bebidas", () => {

        const factory = new DrinkFactory();

        const expected = {
            espresso: 500,
            cappuccino: 900,
            latte: 1000,
            mocha: 1200
        };

        assertEqual(
            factory.getAvailableDrinks().length,
            4
        );

        for (const [type, price] of Object.entries(expected)) {

            const drink = factory.createDrink(type);

            assertEqual(drink.getType(), type);
            assertEqual(drink.getPrice(), price);

            assertEqual(
                drink.getImage(),
                `./assets/images/${type}.jpg`
            );
        }

        assertEqual(
            factory.createDrink("espresso") !==
            factory.createDrink("espresso"),
            true
        );
    });

    // 03 — Factory inválida

    await test("Factory: rejeitar bebida inválida", () => {

        const factory = new DrinkFactory();

        assertThrows(() => {
            factory.createDrink("refrigerante");
        });
    });

    // 04 — Decorator

    await test("Decorator: combinar ingredientes", () => {

        const factory = new DrinkFactory();

        const original = factory.createDrink(
            "cappuccino"
        );

        const chocolate = new ChocolateDecorator(
            original
        );

        const chantilly = new ChantillyDecorator(
            chocolate
        );

        const decorated = new CaramelDecorator(
            chantilly
        );

        assertEqual(original.getPrice(), 900);
        assertEqual(chocolate.getPrice(), 1100);
        assertEqual(chantilly.getPrice(), 1400);
        assertEqual(decorated.getPrice(), 1650);

        assertEqual(
            decorated.getName(),
            "Cappuccino + Chocolate + Chantilly + Caramelo"
        );

        assertEqual(
            original.getName(),
            "Cappuccino"
        );

        assertEqual(
            decorated.getImage(),
            original.getImage()
        );
    });

    // 05 — Strategy

    await test("Strategy: três políticas de desconto", () => {

        const context = new DiscountContext(
            new NormalPriceStrategy()
        );

        assertEqual(
            context.calculate(1650).total,
            1650
        );

        context.setStrategy(
            new LoyaltyDiscountStrategy()
        );

        assertEqual(
            context.calculate(1650).discount,
            165
        );

        assertEqual(
            context.calculate(1650).total,
            1485
        );

        context.setStrategy(
            new HappyHourStrategy()
        );

        assertEqual(
            context.calculate(1650).total,
            1320
        );
    });

    // 06 — Arredondamento

    await test("Strategy: arredondamento e validações", () => {

        const context = new DiscountContext(
            new LoyaltyDiscountStrategy()
        );

        const result = context.calculate(755);

        assertEqual(result.discount, 76);
        assertEqual(result.total, 679);

        assertThrows(() => context.calculate(-100));

        assertThrows(() => context.setStrategy(null));
    });

    // 07 — State

    await test("State: ciclo de vida do pedido", () => {

        const factory = new DrinkFactory();

        const drink = factory.createDrink("latte");

        const context = new DiscountContext(
            new NormalPriceStrategy()
        );

        const order = new Order(
            1,
            drink,
            context.calculate(drink.getPrice())
        );

        assertEqual(order.getStatus(), "waiting");

        assertThrows(() => order.finish());

        assertThrows(() => order.getSaleData());

        order.prepare();

        assertEqual(order.getStatus(), "preparing");

        assertThrows(() => order.prepare());

        order.markReady();

        assertEqual(order.getStatus(), "ready");

        order.finish();

        assertEqual(order.getStatus(), "delivered");

        assertEqual(order.getSaleData().total, 1000);

        assertThrows(() => order.cancel());
    });

    // 08 — State cancelado

    await test("State: impedir ações após cancelamento", () => {

        const drink = new DrinkFactory()
            .createDrink("espresso");

        const context = new DiscountContext(
            new NormalPriceStrategy()
        );

        const order = new Order(
            1,
            drink,
            context.calculate(drink.getPrice())
        );

        order.prepare();
        order.cancel();

        assertEqual(order.getStatus(), "cancelled");

        assertEqual(
            order.getAllowedActions().length,
            0
        );

        assertThrows(() => order.prepare());
        assertThrows(() => order.finish());
    });

    // 09 — Observer

    await test("Observer: inscrição e notificações", async () => {

        const { facade } = await createEnvironment();

        let notifications = 0;
        let lastSnapshot = null;

        const observer = {
            update(snapshot) {
                notifications++;
                lastSnapshot = snapshot;
            }
        };

        facade.subscribe(observer);

        assertEqual(notifications, 1);

        facade.selectDrink("cappuccino");

        assertEqual(notifications, 2);

        assertEqual(
            lastSnapshot.preview.total,
            900
        );

        facade.unsubscribe(observer);

        facade.setExtra("chocolate", true);

        assertEqual(notifications, 2);
    });

    // 10 — Command e Undo

    await test("Command: desfazer etapas do pedido", async () => {

        const { facade } = await createEnvironment();

        facade.selectDrink("espresso");
        facade.prepareOrder();
        facade.markReady();

        assertEqual(
            facade.getSnapshot().status,
            "ready"
        );

        assertEqual(
            facade.getSnapshot().canUndo,
            true
        );

        facade.undo();

        assertEqual(
            facade.getSnapshot().status,
            "preparing"
        );

        facade.undo();

        const snapshot = facade.getSnapshot();

        assertEqual(snapshot.status, "waiting");

        assertEqual(snapshot.canUndo, false);

        assertEqual(snapshot.editable, true);

        assertEqual(snapshot.preview.total, 500);

        assertEqual(
            snapshot.dashboard.pendingOrders,
            0
        );
    });

    // 11 — Facade e venda completa

    await test("Facade: realizar venda completa", async () => {

        const { facade } = await createEnvironment();

        assertEqual(
            facade.selectDrink("cappuccino"),
            true
        );

        facade.setExtra("chocolate", true);
        facade.setExtra("chantilly", true);
        facade.setExtra("caramelo", true);

        facade.setDiscount("happy-hour");

        assertEqual(
            facade.getOrderPreview().total,
            1320
        );

        assertEqual(facade.prepareOrder(), true);
        assertEqual(facade.markReady(), true);
        assertEqual(facade.finishOrder(), true);

        const snapshot = facade.getSnapshot();

        assertEqual(snapshot.status, "delivered");

        assertEqual(
            snapshot.dashboard.totalRevenue,
            1320
        );

        assertEqual(snapshot.dashboard.totalSales, 1);

        assertEqual(snapshot.dashboard.pendingOrders, 0);

        assertEqual(snapshot.salesHistory.length, 1);

        assertEqual(snapshot.canUndo, false);
    });

    // 12 — Cancelamento

    await test("Facade: cancelar sem alterar faturamento", async () => {

        const { facade } = await createEnvironment();

        facade.selectDrink("mocha");
        facade.prepareOrder();

        assertEqual(facade.cancelOrder(), true);

        const snapshot = facade.getSnapshot();

        assertEqual(snapshot.status, "cancelled");

        assertEqual(snapshot.dashboard.totalRevenue, 0);

        assertEqual(snapshot.dashboard.totalSales, 0);

        assertEqual(snapshot.dashboard.pendingOrders, 0);

        assertEqual(snapshot.canUndo, false);

        facade.newOrder();

        assertEqual(
            facade.getSnapshot().preview.total,
            0
        );
    });

    // 13 — Tratamento de erros

    await test("Facade: impedir preparo sem bebida", async () => {

        const { facade } = await createEnvironment();

        let eventReceived = null;

        facade.subscribe({
            update(snapshot, event) {
                eventReceived = event;
            }
        });

        assertEqual(
            facade.prepareOrder(),
            false
        );

        assertEqual(
            facade.getSnapshot().status,
            "waiting"
        );

        assertEqual(
            eventReceived.type,
            "error"
        );

        assertEqual(
            facade.getSnapshot().dashboard.pendingOrders,
            0
        );
    });

    // 14 — Integridade financeira

    await test("Singleton: impedir venda duplicada", async () => {

        const { coffeeShop } = await createEnvironment();

        const id = coffeeShop.createOrder();

        const sale = {
            id,
            description: "Espresso",
            discount: 0,
            total: 500
        };

        coffeeShop.completeSale(sale);

        assertThrows(() => {
            coffeeShop.completeSale(sale);
        });

        assertEqual(coffeeShop.getTotalSales(), 1);

        assertEqual(coffeeShop.getTotalRevenue(), 500);

        const history = coffeeShop.getSalesHistory();

        history[0].total = 99999;

        assertEqual(
            coffeeShop.getSalesHistory()[0].total,
            500
        );
    });

    // 15 — Persistência

    await test("LocalStorage: recuperar vendas salvas", async () => {

        const storage = createMemoryStorage();

        const first = await createEnvironment(storage);

        first.facade.selectDrink("mocha");

        first.facade.setExtra("chantilly", true);

        first.facade.setDiscount("loyalty");

        first.facade.prepareOrder();

        first.facade.markReady();

        first.facade.finishOrder();

        // Simular uma nova execução da aplicação
        const second = await createEnvironment(storage);

        assertEqual(
            second.coffeeShop.getTotalRevenue(),
            1350
        );

        assertEqual(
            second.coffeeShop.getTotalSales(),
            1
        );

        assertEqual(
            second.coffeeShop.getSalesHistory().length,
            1
        );

        assertEqual(
            second.coffeeShop.createOrder(),
            2
        );
    });

    // 16 — Preferência de som

    await test("Dependency Injection: recuperar preferência de som", async () => {

        const storage = createMemoryStorage();

        const first = await createEnvironment(storage);

        first.facade.toggleSound();

        assertEqual(storage.load("sound"), false);

        const second = await createEnvironment(storage);

        assertEqual(
            second.facade.getSnapshot().soundEnabled,
            false
        );
    });

    // 17 — Pedidos interrompidos

    await test("Persistência: descartar pedido interrompido", async () => {

        const storage = createMemoryStorage();

        const first = await createEnvironment(storage);

        first.facade.selectDrink("espresso");

        first.facade.prepareOrder();

        assertEqual(
            first.coffeeShop.getPendingOrders(),
            1
        );

        const second = await createEnvironment(storage);

        assertEqual(
            second.coffeeShop.getPendingOrders(),
            0
        );

        assertEqual(
            second.coffeeShop.getTotalRevenue(),
            0
        );

        assertEqual(
            second.coffeeShop.createOrder(),
            2
        );
    });

    // 18 — Integração do container com a interface

    await test("DependencyContainer: integração com o HTML", async () => {

        const response = await fetch("../index.html");

        assertEqual(response.ok, true);

        const html = await response.text();

        const fixture = new DOMParser().parseFromString(
            html,
            "text/html"
        );

        const storage = createMemoryStorage();

        // Evitar áudio durante os testes
        storage.save("sound", false);

        const facade = DependencyContainer.createApplication(
            fixture,
            storage
        );

        facade.selectDrink("cappuccino");

        facade.setExtra("chocolate", true);

        facade.setDiscount("happy-hour");

        const expectedTotal = (880 / 100).toLocaleString(
            "pt-BR",
            {
                style: "currency",
                currency: "BRL"
            }
        );

        assertEqual(
            fixture.getElementById("order-total").textContent,
            expectedTotal
        );

        assertEqual(
            fixture.querySelector(
                '[data-drink="cappuccino"]'
            ).getAttribute("aria-pressed"),
            "true"
        );

        assertEqual(
            fixture.querySelector(
                '[data-extra="chocolate"]'
            ).checked,
            true
        );

        assertEqual(
            fixture.getElementById("prepare-button").disabled,
            false
        );

        facade.prepareOrder();

        assertEqual(
            fixture.querySelector(
                '[data-drink="espresso"]'
            ).disabled,
            true
        );

        facade.markReady();

        facade.finishOrder();

        assertEqual(
            fixture.getElementById("total-sales").textContent,
            "1"
        );

        assertEqual(
            fixture.getElementById("total-revenue").textContent,
            expectedTotal
        );
    });

    // ========================================
    // RESULTADO FINAL
    // ========================================

    const status = document.getElementById("status");

    if (failed === 0) {

        status.textContent =
            `Todos os ${passed} testes passaram com sucesso!`;

        status.style.background = "#388E3C";

    } else {

        status.textContent =
            `${failed} teste(s) apresentaram falhas.`;

        status.style.background = "#C62828";
    }

    console.table({
        Total: passed + failed,
        Aprovados: passed,
        Reprovados: failed
    });
}

runTests();
