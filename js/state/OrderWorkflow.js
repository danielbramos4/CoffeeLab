
import { Order } from "./Order.js";

export class OrderWorkflow {
    #order = null;
    #soundEnabled = true;
    #storage;

    constructor(coffeeShop, orderPreview, storage = null) {

        this.coffeeShop = coffeeShop;

        this.orderPreview = orderPreview;

        this.#storage = storage;

        const savedSound = this.#storage
            ? this.#storage.load("sound", true)
            : true;

        this.#soundEnabled =
            typeof savedSound === "boolean"
                ? savedSound
                : true;
    }

    // ========================================
    // VALIDAR EDIÇÃO DO PEDIDO
    // ========================================

    ensureEditable() {

        if (this.#order !== null) {
            throw new Error(
                "O pedido não pode mais ser alterado."
            );
        }
    }

    requireOrder() {

        if (!this.#order) {
            throw new Error("Nenhum pedido iniciado.");
        }

        return this.#order;
    }

    // ========================================
    // PERSONALIZAÇÃO
    // ========================================

    selectDrink(type) {
        this.ensureEditable();

        this.orderPreview.selectDrink(type);
    }

    setExtra(type, selected) {
        this.ensureEditable();

        this.orderPreview.setExtra(type, selected);
    }

    setDiscount(type) {
        this.ensureEditable();

        this.orderPreview.setDiscount(type);
    }

    // ========================================
    // PREPARAR PEDIDO
    // ========================================

    prepare() {

        this.ensureEditable();

        const drink = this.orderPreview.getDecoratedDrink();

        if (!drink) {
            throw new Error(
                "Selecione uma bebida antes de preparar."
            );
        }

        const preview = this.orderPreview.getSnapshot();

        const pricing = {
            strategy: preview.strategy,
            percentage: preview.percentage,
            subtotal: preview.subtotal,
            discount: preview.discount,
            total: preview.total
        };

        const id = this.coffeeShop.createOrder();

        try {

            const order = new Order(
                id,
                drink,
                pricing
            );

            order.prepare();

            this.#order = order;

        } catch (error) {

            this.coffeeShop.cancelOrder(id);

            throw error;
        }
    }

    // ========================================
    // MARCAR COMO PRONTO
    // ========================================

    markReady() {

        const order = this.requireOrder();

        order.markReady();
    }

    // ========================================
    // FINALIZAR VENDA
    // ========================================

    finish() {

        const order = this.requireOrder();

        order.finish();

        this.coffeeShop.completeSale(
            order.getSaleData()
        );
    }

    // ========================================
    // CANCELAR PEDIDO
    // ========================================

    cancel() {

        const order = this.requireOrder();

        order.cancel();

        this.coffeeShop.cancelOrder(
            order.getId()
        );
    }

    // ========================================
    // DESFAZER PREPARAÇÃO
    // ========================================

    undoPrepare() {

        const order = this.requireOrder();

        if (order.getStatus() !== "preparing") {
            throw new Error(
                "Não é possível desfazer a preparação."
            );
        }

        order.cancel();

        this.coffeeShop.cancelOrder(
            order.getId()
        );

        this.#order = null;
    }

    // ========================================
    // DESFAZER PEDIDO PRONTO
    // ========================================

    undoMarkReady() {

        const order = this.requireOrder();

        order.undoMarkReady();
    }

    // ========================================
    // NOVO PEDIDO
    // ========================================

    newOrder() {

        if (this.#order) {

            const status = this.#order.getStatus();

            if (
                status !== "delivered" &&
                status !== "cancelled"
            ) {
                throw new Error(
                    "Finalize ou cancele o pedido atual."
                );
            }
        }

        this.#order = null;

        this.orderPreview.reset();
    }

    // ========================================
    // CONTROLE DE SOM
    // ========================================

    toggleSound() {

        this.#soundEnabled = !this.#soundEnabled;

        if (this.#storage) {

            this.#storage.save(
                "sound",
                this.#soundEnabled
            );
        }
    }

    // ========================================
    // DADOS PARA OS OBSERVADORES
    // ========================================

    getSnapshot() {

        const preview = this.orderPreview.getSnapshot();

        return {

            orderId: this.#order
                ? this.#order.getId()
                : null,

            status: this.#order
                ? this.#order.getStatus()
                : "waiting",

            statusLabel: this.#order
                ? this.#order.getStatusLabel()
                : "Aguardando",

            allowedActions: this.#order
                ? this.#order.getAllowedActions()
                : ["prepare"],

            editable: this.#order === null,

            preview: preview,

            dashboard: this.coffeeShop.getDashboardData(),

            salesHistory: this.coffeeShop.getSalesHistory(),

            soundEnabled: this.#soundEnabled
        };
    }
}
