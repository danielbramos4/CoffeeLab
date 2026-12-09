
export class DrinkDecorator {

    constructor(drink) {

        if (new.target === DrinkDecorator) {
            throw new Error(
                "DrinkDecorator não pode ser instanciado diretamente."
            );
        }

        this.drink = drink;
    }

    getType() {
        return this.drink.getType();
    }

    getName() {
        return this.drink.getName();
    }

    getDescription() {
        return this.drink.getDescription();
    }

    getPrice() {
        return this.drink.getPrice();
    }

    getImage() {
        return this.drink.getImage();
    }
}
