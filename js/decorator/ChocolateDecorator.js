
import { DrinkDecorator } from "./DrinkDecorator.js";

export class ChocolateDecorator extends DrinkDecorator {

    constructor(drink) {
        super(drink);
    }

    getName() {
        return `${this.drink.getName()} + Chocolate`;
    }

    getDescription() {
        return `${this.drink.getDescription()} Com chocolate adicional.`;
    }

    getPrice() {
        return this.drink.getPrice() + 200;
    }
}
