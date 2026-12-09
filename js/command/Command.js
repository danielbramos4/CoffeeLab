
export class Command {

    constructor() {
        if (new.target === Command) {
            throw new Error(
                "Command não pode ser instanciada diretamente."
            );
        }
    }

    execute() {
        throw new Error(
            "O método execute() deve ser implementado."
        );
    }

    undo() {
        throw new Error(
            "Este comando não pode ser desfeito."
        );
    }
}
