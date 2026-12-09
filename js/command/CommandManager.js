
import { Command } from "./Command.js";

export class CommandManager {

    #history = [];

    execute(command, options = {}) {

        if (!(command instanceof Command)) {
            throw new Error("Comando inválido.");
        }

        const result = command.execute();

        if (options.clearHistory) {
            this.clear();
        }

        if (options.reversible) {
            this.#history.push(command);
        }

        return result;
    }

    undo() {

        if (!this.canUndo()) {
            throw new Error(
                "Nenhuma ação disponível para desfazer."
            );
        }

        const command = this.#history[
            this.#history.length - 1
        ];

        command.undo();

        this.#history.pop();
    }

    canUndo() {
        return this.#history.length > 0;
    }

    clear() {
        this.#history = [];
    }
}
