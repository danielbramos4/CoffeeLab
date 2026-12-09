
export class DiscountStrategy {

    constructor() {
        if (new.target === DiscountStrategy) {
            throw new Error(
                "DiscountStrategy não pode ser instanciada diretamente."
            );
        }
    }

    getName() {
        throw new Error(
            "O método getName() deve ser implementado."
        );
    }

    getPercentage() {
        throw new Error(
            "O método getPercentage() deve ser implementado."
        );
    }

    calculateDiscount(subtotal) {

        if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
            throw new Error("Subtotal inválido.");
        }

        return Math.round(
            subtotal * this.getPercentage() / 100
        );
    }

    calculateTotal(subtotal) {

        return subtotal - this.calculateDiscount(subtotal);
    }
}
