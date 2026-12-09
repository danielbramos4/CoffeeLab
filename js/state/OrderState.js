
// ========================================
// CLASSE BASE DOS ESTADOS
// ========================================

export class OrderState {

    constructor() {
        if (new.target === OrderState) {
            throw new Error(
                "OrderState não pode ser instanciada diretamente."
            );
        }
    }

    getStatus() {
        throw new Error("O método getStatus() deve ser implementado.");
    }

    getLabel() {
        throw new Error("O método getLabel() deve ser implementado.");
    }

    getAllowedActions() {
        return [];
    }

    prepare() {
        throw new Error(
            `Não é possível preparar um pedido no estado ${this.getLabel()}.`
        );
    }

    markReady() {
        throw new Error(
            `Não é possível marcar como pronto um pedido no estado ${this.getLabel()}.`
        );
    }

    finish() {
        throw new Error(
            `Não é possível finalizar um pedido no estado ${this.getLabel()}.`
        );
    }

    cancel() {
        throw new Error(
            `Não é possível cancelar um pedido no estado ${this.getLabel()}.`
        );
    }
}

// ========================================
// ESTADO: AGUARDANDO
// ========================================

export class WaitingState extends OrderState {

    getStatus() {
        return "waiting";
    }

    getLabel() {
        return "Aguardando";
    }

    getAllowedActions() {
        return ["prepare", "cancel"];
    }

    prepare() {
        return new PreparingState();
    }

    cancel() {
        return new CancelledState();
    }
}

// ========================================
// ESTADO: EM PREPARAÇÃO
// ========================================

export class PreparingState extends OrderState {

    getStatus() {
        return "preparing";
    }

    getLabel() {
        return "Em preparação";
    }

    getAllowedActions() {
        return ["markReady", "cancel"];
    }

    markReady() {
        return new ReadyState();
    }

    cancel() {
        return new CancelledState();
    }
}

// ========================================
// ESTADO: PRONTO
// ========================================

export class ReadyState extends OrderState {

    getStatus() {
        return "ready";
    }

    getLabel() {
        return "Pronto";
    }

    getAllowedActions() {
        return ["finish", "cancel"];
    }

    finish() {
        return new DeliveredState();
    }

    cancel() {
        return new CancelledState();
    }
}

// ========================================
// ESTADO: ENTREGUE
// ========================================

export class DeliveredState extends OrderState {

    getStatus() {
        return "delivered";
    }

    getLabel() {
        return "Entregue";
    }
}

// ========================================
// ESTADO: CANCELADO
// ========================================

export class CancelledState extends OrderState {

    getStatus() {
        return "cancelled";
    }

    getLabel() {
        return "Cancelado";
    }
}
