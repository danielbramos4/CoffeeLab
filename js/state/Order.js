
import {
    WaitingState,
    PreparingState
} from "./OrderState.js";
export class Order {

    #id;
    #drink;
    #pricing;
    #state;
    #createdAt;

    constructor(id, drink, pricing) {

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Identificador do pedido inválido.");
        }

        if (
            !drink ||
            typeof drink.getPrice !== "function" ||
            typeof drink.getName !== "function"
        ) {
            throw new Error("Bebida inválida.");
        }

        if (
            !pricing ||
            !Number.isSafeInteger(pricing.subtotal) ||
            !Number.isSafeInteger(pricing.discount) ||
            !Number.isSafeInteger(pricing.total) ||
            pricing.subtotal !== drink.getPrice() ||
            pricing.discount < 0 ||
            pricing.total < 0 ||
            pricing.total !== pricing.subtotal - pricing.discount
        ) {
            throw new Error("Valores do pedido inválidos.");
        }

        this.#id = id;
        this.#drink = drink;

        // Preserva os valores calculados no momento do pedido
        this.#pricing = Object.freeze({ ...pricing });

        this.#state = new WaitingState();
        this.#createdAt = new Date().toISOString();
    }

    getId() {
        return this.#id;
    }

    getDrink() {
        return this.#drink;
    }

    getPricing() {
        return { ...this.#pricing };
    }

    getStatus() {
        return this.#state.getStatus();
    }

    getStatusLabel() {
        return this.#state.getLabel();
    }

    getAllowedActions() {
        return this.#state.getAllowedActions();
    }

    getCreatedAt() {
        return this.#createdAt;
    }

    // ========================================
    // TRANSIÇÕES DE ESTADO
    // ========================================

    prepare() {
        this.#state = this.#state.prepare();
    }

    markReady() {
        this.#state = this.#state.markReady();
    }

    finish() {
        this.#state = this.#state.finish();
    }

    cancel() {
        this.#state = this.#state.cancel();
    }

    undoMarkReady() {

    if (this.getStatus() !== "ready") {
        throw new Error(
            "Somente pedidos prontos podem retornar ao preparo."
        );
    }

    this.#state = new PreparingState();
}

    // ========================================
    // INFORMAÇÕES DO PEDIDO
    // ========================================

    getSummary() {
        return {
            id: this.#id,
            description: this.#drink.getName(),
            strategy: this.#pricing.strategy,
            percentage: this.#pricing.percentage,
            subtotal: this.#pricing.subtotal,
            discount: this.#pricing.discount,
            total: this.#pricing.total,
            status: this.getStatus(),
            statusLabel: this.getStatusLabel(),
            createdAt: this.#createdAt
        };
    }

    // ========================================
    // DADOS PARA REGISTRO DA VENDA
    // ========================================

    getSaleData() {

        if (this.getStatus() !== "delivered") {
            throw new Error(
                "Somente pedidos entregues podem ser registrados como venda."
            );
        }

        return {
            id: this.#id,
            description: this.#drink.getName(),
            discount: this.#pricing.discount,
            total: this.#pricing.total
        };
    }
}
