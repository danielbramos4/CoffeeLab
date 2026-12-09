
export class LocalStorageRepository {

    #storageProvider;
    #prefix;

    constructor(storageProvider, prefix = "coffeelab") {

        this.#storageProvider = storageProvider;
        this.#prefix = prefix;
    }

    #getKey(key) {

        return `${this.#prefix}:${key}`;
    }

    // Salvar dados
    save(key, value) {

        try {

            const storage = this.#storageProvider();

            storage.setItem(
                this.#getKey(key),
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.warn(
                "Erro ao salvar dados:",
                error.message
            );

            return false;
        }
    }

    // Recuperar dados
    load(key, defaultValue = null) {

        try {

            const storage = this.#storageProvider();

            const data = storage.getItem(
                this.#getKey(key)
            );

            if (data === null) {
                return defaultValue;
            }

            return JSON.parse(data);

        } catch (error) {

            console.warn(
                "Erro ao recuperar dados:",
                error.message
            );

            return defaultValue;
        }
    }

    // Remover dados
    remove(key) {

        try {

            const storage = this.#storageProvider();

            storage.removeItem(
                this.#getKey(key)
            );

            return true;

        } catch (error) {

            console.warn(
                "Erro ao remover dados:",
                error.message
            );

            return false;
        }
    }
}
