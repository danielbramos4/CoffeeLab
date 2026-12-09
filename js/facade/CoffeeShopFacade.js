
import {
    SelectDrinkCommand,
    SetExtraCommand,
    SetDiscountCommand,
    PrepareOrderCommand,
    MarkReadyCommand,
    FinishOrderCommand,
    CancelOrderCommand,
    NewOrderCommand,
    ToggleSoundCommand,
    UndoCommand
} from "../command/OrderCommands.js";

export class CoffeeShopFacade {

    #workflow;
    #commandManager;
    #observers = new Set();

    constructor(workflow, commandManager) {

        this.#workflow = workflow;
        this.#commandManager = commandManager;
    }

    // ========================================
    // OBSERVER
    // ========================================

    subscribe(observer) {

        if (!observer || typeof observer.update !== "function") {
            throw new Error("Observador inválido.");
        }

        this.#observers.add(observer);

        this.#updateObserver(
            observer,
            this.getSnapshot(),
            null
        );
    }

    unsubscribe(observer) {

        this.#observers.delete(observer);
    }

    #updateObserver(observer, snapshot, event) {

        try {

            observer.update(snapshot, event);

        } catch (error) {

            console.error(
                "Erro ao atualizar observador:",
                error
            );
        }
    }

    #notify(snapshot, event = null) {

        this.#observers.forEach(observer => {

            this.#updateObserver(
                observer,
                snapshot,
                event
            );
        });
    }

    // ========================================
    // ESTADO ATUAL DA APLICAÇÃO
    // ========================================

    getSnapshot() {

        return {
            ...this.#workflow.getSnapshot(),
            canUndo: this.#commandManager.canUndo()
        };
    }

    getOrderPreview() {

        return this.getSnapshot().preview;
    }

    // ========================================
    // EXECUÇÃO CENTRALIZADA DOS COMANDOS
    // ========================================

    #execute(command, options = {}, event = null) {

        try {

            this.#commandManager.execute(
                command,
                options
            );

        } catch (error) {

            console.error(error);

            this.#notify(this.getSnapshot(), {
                message: error.message,
                type: "error"
            });

            return false;
        }

        const snapshot = this.getSnapshot();

        const notification =
            typeof event === "function"
                ? event(snapshot)
                : event;

        this.#notify(snapshot, notification);

        return true;
    }

    // ========================================
    // SELECIONAR BEBIDA
    // ========================================

    selectDrink(type) {

        return this.#execute(
            new SelectDrinkCommand(
                this.#workflow,
                type
            )
        );
    }

    // ========================================
    // INGREDIENTES ADICIONAIS
    // ========================================

    setExtra(type, selected) {

        return this.#execute(
            new SetExtraCommand(
                this.#workflow,
                type,
                selected
            )
        );
    }

    // ========================================
    // ESTRATÉGIA DE DESCONTO
    // ========================================

    setDiscount(type) {

        return this.#execute(
            new SetDiscountCommand(
                this.#workflow,
                type
            )
        );
    }

    // ========================================
    // PREPARAR PEDIDO
    // ========================================

    prepareOrder() {

        return this.#execute(

            new PrepareOrderCommand(this.#workflow),

            { reversible: true },

            {
                message: "Pedido em preparação!",
                type: "info",
                sound: "prepare"
            }
        );
    }

    // ========================================
    // MARCAR PEDIDO COMO PRONTO
    // ========================================

    markReady() {

        return this.#execute(

            new MarkReadyCommand(this.#workflow),

            { reversible: true },

            {
                message: "Sua bebida está pronta!",
                type: "success",
                sound: "ready"
            }
        );
    }

    // ========================================
    // FINALIZAR VENDA
    // ========================================

    finishOrder() {

        return this.#execute(

            new FinishOrderCommand(this.#workflow),

            { clearHistory: true },

            {
                message: "Venda realizada com sucesso!",
                type: "success",
                sound: "success"
            }
        );
    }

    // ========================================
    // CANCELAR PEDIDO
    // ========================================

    cancelOrder() {

        return this.#execute(

            new CancelOrderCommand(this.#workflow),

            { clearHistory: true },

            {
                message: "Pedido cancelado.",
                type: "error",
                sound: "cancel"
            }
        );
    }

    // ========================================
    // DESFAZER AÇÃO
    // ========================================

    undo() {

        return this.#execute(

            new UndoCommand(this.#commandManager),

            {},

            {
                message: "Última ação desfeita.",
                type: "info",
                sound: "undo"
            }
        );
    }

    // ========================================
    // NOVO PEDIDO
    // ========================================

    newOrder() {

        return this.#execute(

            new NewOrderCommand(this.#workflow),

            { clearHistory: true },

            {
                message: "Novo pedido iniciado.",
                type: "info"
            }
        );
    }

    resetOrder() {

        return this.newOrder();
    }

    // ========================================
    // ATIVAR OU DESATIVAR SOM
    // ========================================

    toggleSound() {

        return this.#execute(

            new ToggleSoundCommand(this.#workflow),

            {},

            snapshot => ({
                message: snapshot.soundEnabled
                    ? "Notificações sonoras ativadas."
                    : "Notificações sonoras desativadas.",

                type: "info"
            })
        );
    }
}
