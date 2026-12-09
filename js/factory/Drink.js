
export class Drink {

    constructor(type, name, description, price, image) {
        if (new.target === Drink) {
            throw new Error(
                "A classe Drink não pode ser instanciada diretamente."
            );
        }

        this.type = type;
        this.name = name;
        this.description = description;
        this.price = price;
        this.image = image;
    }

    getType() {
        return this.type;
    }

    getName() {
        return this.name;
    }

    getDescription() {
        return this.description;
    }

    getPrice() {
        return this.price;
    }

    getImage() {
        return this.image;
    }
}
