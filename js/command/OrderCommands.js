
import { Command } from "./Command.js";

// Selecionar bebida
export class SelectDrinkCommand extends Command {

    constructor(workflow, type) {
        super();
        this.workflow = workflow;
        this.type = type;
    }

    execute() {
        this.workflow.selectDrink(this.type);
    }
}

// Adicionar ou remover ingrediente
export class SetExtraCommand extends Command {

    constructor(workflow, type, selected) {
        super();
        this.workflow = workflow;
        this.type = type;
        this.selected = selected;
    }

    execute() {
        this.workflow.setExtra(
            this.type,
            this.selected
        );
    }
}

// Alterar desconto
export class SetDiscountCommand extends Command {

    constructor(workflow, type) {
        super();
        this.workflow = workflow;
        this.type = type;
    }

    execute() {
        this.workflow.setDiscount(this.type);
    }
}

// Preparar pedido
export class PrepareOrderCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.prepare();
    }

    undo() {
        this.workflow.undoPrepare();
    }
}

// Marcar pedido como pronto
export class MarkReadyCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.markReady();
    }

    undo() {
        this.workflow.undoMarkReady();
    }
}

// Finalizar venda
export class FinishOrderCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.finish();
    }
}

// Cancelar pedido
export class CancelOrderCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.cancel();
    }
}

// Criar novo pedido
export class NewOrderCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.newOrder();
    }
}

// Ativar ou desativar som
export class ToggleSoundCommand extends Command {

    constructor(workflow) {
        super();
        this.workflow = workflow;
    }

    execute() {
        this.workflow.toggleSound();
    }
}

export class UndoCommand extends Command {

    constructor(commandManager) {
        super();
        this.commandManager = commandManager;
    }

    execute() {
        this.commandManager.undo();
    }
}