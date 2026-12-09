
// ========================================
// IMPORTAÇÕES DOS PADRÕES
// ========================================

// Singleton
import { CoffeeShop } from "../singleton/CoffeeShop.js";

// Factory
import { DrinkFactory } from "../factory/DrinkFactory.js";

// Decorator
import { ChocolateDecorator } from "../decorator/ChocolateDecorator.js";
import { ChantillyDecorator } from "../decorator/ChantillyDecorator.js";
import { CaramelDecorator } from "../decorator/CaramelDecorator.js";

// Strategy
import { NormalPriceStrategy } from "../strategy/NormalPriceStrategy.js";
import { LoyaltyDiscountStrategy } from "../strategy/LoyaltyDiscountStrategy.js";
import { HappyHourStrategy } from "../strategy/HappyHourStrategy.js";
import { DiscountContext } from "../strategy/DiscountContext.js";

// State
import { OrderWorkflow } from "../state/OrderWorkflow.js";

// Observer
import { OrderPreview } from "../observer/OrderPreview.js";
import { OrderPreviewView } from "../observer/OrderPreviewView.js";
import { OrderLifecycleView } from "../observer/OrderLifecycleView.js";
import { NotificationObserver } from "../observer/NotificationObserver.js";

// Command
import { CommandManager } from "../command/CommandManager.js";

// Facade
import { CoffeeShopFacade } from "../facade/CoffeeShopFacade.js";

// ========================================
// DEPENDENCY INJECTION
// ========================================

export class DependencyContainer {

    static createApplication(document, storage) {

        // ========================================
        // 1. SINGLETON
        // ========================================

        const coffeeShop = CoffeeShop.getInstance(
            storage
        );

        // ========================================
        // 2. FACTORY
        // ========================================

        const drinkFactory = new DrinkFactory();

        // ========================================
        // 3. DECORATOR
        // ========================================

        const decorators = new Map([

            ["chocolate", ChocolateDecorator],

            ["chantilly", ChantillyDecorator],

            ["caramelo", CaramelDecorator]
        ]);

        // ========================================
        // 4. STRATEGY
        // ========================================

        const normalStrategy =
            new NormalPriceStrategy();

        const strategies = new Map([

            ["normal", normalStrategy],

            ["loyalty", new LoyaltyDiscountStrategy()],

            ["happy-hour", new HappyHourStrategy()]
        ]);

        const discountContext = new DiscountContext(
            normalStrategy
        );

        // ========================================
        // 5. RESUMO DO PEDIDO
        // ========================================

        const orderPreview = new OrderPreview(

            drinkFactory,

            discountContext,

            decorators,

            strategies
        );

        // ========================================
        // 6. STATE
        // ========================================

        const orderWorkflow = new OrderWorkflow(

            coffeeShop,

            orderPreview,

            storage
        );

        // ========================================
        // 7. COMMAND
        // ========================================

        const commandManager = new CommandManager();

        // ========================================
        // 8. FACADE
        // ========================================

        const facade = new CoffeeShopFacade(

            orderWorkflow,

            commandManager
        );

        // ========================================
        // 9. OBSERVADORES
        // ========================================

        const orderPreviewView = new OrderPreviewView(
            document
        );

        const orderLifecycleView = new OrderLifecycleView(
            document
        );

        const notificationObserver = new NotificationObserver(
            document
        );

        // ========================================
        // 10. INSCRIÇÃO DOS OBSERVADORES
        // ========================================

        facade.subscribe(orderPreviewView);

        facade.subscribe(orderLifecycleView);

        facade.subscribe(notificationObserver);

        // ========================================
        // 11. RETORNAR A APLICAÇÃO
        // ========================================

        return facade;
    }
}
