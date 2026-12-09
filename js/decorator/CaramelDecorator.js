
import { DrinkDecorator } from "./DrinkDecorator.js";

export class CaramelDecorator extends DrinkDecorator {

    constructor(drink) {
        super(drink);
    }

    getName() {
        return `${this.drink.getName()} + Caramelo`;
    }

    getDescription() {
        return `${this.drink.getDescription()} Com calda de caramelo.`;
    }

    getPrice() {
        return this.drink.getPrice() + 250;
    }
}
