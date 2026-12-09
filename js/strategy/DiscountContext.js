
import { DiscountStrategy } from "./DiscountStrategy.js";

export class DiscountContext {

    #strategy;

    constructor(strategy) {
        this.setStrategy(strategy);
    }

    setStrategy(strategy) {

        if (!(strategy instanceof DiscountStrategy)) {
            throw new Error("Estratégia de desconto inválida.");
        }

        this.#strategy = strategy;
    }

    getStrategy() {
        return this.#strategy;
    }

    getStrategyName() {
        return this.#strategy.getName();
    }

    getDiscountPercentage() {
        return this.#strategy.getPercentage();
    }

    calculateDiscount(subtotal) {
        return this.#strategy.calculateDiscount(subtotal);
    }

    calculateTotal(subtotal) {
        return this.#strategy.calculateTotal(subtotal);
    }

    calculate(subtotal) {

        const discount = this.calculateDiscount(subtotal);

        return {
            strategy: this.getStrategyName(),
            percentage: this.getDiscountPercentage(),
            subtotal: subtotal,
            discount: discount,
            total: subtotal - discount
        };
    }
}
