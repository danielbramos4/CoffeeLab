
import { DrinkDecorator } from "./DrinkDecorator.js";

export class ChantillyDecorator extends DrinkDecorator {

    constructor(drink) {
        super(drink);
    }

    getName() {
        return `${this.drink.getName()} + Chantilly`;
    }

    getDescription() {
        return `${this.drink.getDescription()} Com cobertura de chantilly.`;
    }

    getPrice() {
        return this.drink.getPrice() + 300;
    }
}
