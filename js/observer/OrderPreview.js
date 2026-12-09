
export class OrderPreview {

    #observers = new Set();

    #drink = null;
    #extras = new Set();
    #discountType = "normal";

    constructor(
        drinkFactory,
        discountContext,
        decorators,
        strategies
    ) {
        this.drinkFactory = drinkFactory;
        this.discountContext = discountContext;
        this.decorators = decorators;
        this.strategies = strategies;
    }

    // ========================================
    // OBSERVER
    // ========================================

    subscribe(observer) {
        this.#observers.add(observer);

        observer.update(this.getSnapshot());
    }

    unsubscribe(observer) {
        this.#observers.delete(observer);
    }

    notify() {
        const snapshot = this.getSnapshot();

        this.#observers.forEach(observer => {
            observer.update(snapshot);
        });
    }

    // ========================================
    // SELECIONAR BEBIDA
    // ========================================

    selectDrink(type) {
        this.#drink = this.drinkFactory.createDrink(type);

        this.notify();
    }

    // ========================================
    // ADICIONAR OU REMOVER INGREDIENTES
    // ========================================

    setExtra(type, selected) {

        if (!this.decorators.has(type)) {
            throw new Error("Ingrediente inválido.");
        }

        if (selected) {
            this.#extras.add(type);
        } else {
            this.#extras.delete(type);
        }

        this.notify();
    }

    // ========================================
    // SELECIONAR ESTRATÉGIA DE DESCONTO
    // ========================================

    setDiscount(type) {

        const strategy = this.strategies.get(type);

        if (!strategy) {
            throw new Error("Estratégia inválida.");
        }

        this.discountContext.setStrategy(strategy);

        this.#discountType = type;

        this.notify();
    }

    // ========================================
    // APLICAR DECORADORES
    // ========================================

    getDecoratedDrink() {

        if (!this.#drink) {
            return null;
        }

        let decoratedDrink = this.#drink;

        for (const type of this.#extras) {

            const Decorator = this.decorators.get(type);

            decoratedDrink = new Decorator(decoratedDrink);
        }

        return decoratedDrink;
    }

    // ========================================
    // CALCULAR RESUMO DO PEDIDO
    // ========================================

    getSnapshot() {

        const decoratedDrink = this.getDecoratedDrink();

        const basePrice = this.#drink
            ? this.#drink.getPrice()
            : 0;

        const subtotal = decoratedDrink
            ? decoratedDrink.getPrice()
            : 0;

        const pricing = this.discountContext.calculate(
            subtotal
        );

        return {
            drinkType: this.#drink
                ? this.#drink.getType()
                : null,

            name: decoratedDrink
                ? decoratedDrink.getName()
                : "Nenhuma bebida selecionada",

            description: decoratedDrink
                ? decoratedDrink.getDescription()
                : "Selecione uma bebida no cardápio.",

            image: decoratedDrink
                ? decoratedDrink.getImage()
                : null,

            extras: [...this.#extras],

            discountType: this.#discountType,

            basePrice: basePrice,
            extrasPrice: subtotal - basePrice,
            subtotal: subtotal,
            discount: pricing.discount,
            total: pricing.total,
            percentage: pricing.percentage,
            strategy: pricing.strategy
        };
    }

    // ========================================
    // LIMPAR SELEÇÕES
    // ========================================

    reset() {

        this.#drink = null;
        this.#extras.clear();

        this.#discountType = "normal";

        this.discountContext.setStrategy(
            this.strategies.get("normal")
        );

        this.notify();
    }
}
