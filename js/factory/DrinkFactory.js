
import { Espresso } from "./Espresso.js";
import { Cappuccino } from "./Cappuccino.js";
import { Latte } from "./Latte.js";
import { Mocha } from "./Mocha.js";

export class DrinkFactory {

    createDrink(type) {

        switch (type) {

            case "espresso":
                return new Espresso();

            case "cappuccino":
                return new Cappuccino();

            case "latte":
                return new Latte();

            case "mocha":
                return new Mocha();

            default:
                throw new Error(
                    `Tipo de bebida inválido: ${type}`
                );
        }
    }

    getAvailableDrinks() {
        return [
            this.createDrink("espresso"),
            this.createDrink("cappuccino"),
            this.createDrink("latte"),
            this.createDrink("mocha")
        ];
    }
}
