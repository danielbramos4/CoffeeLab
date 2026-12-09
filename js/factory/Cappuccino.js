
import { Drink } from "./Drink.js";

export class Cappuccino extends Drink {

    constructor() {
        super(
            "cappuccino",
            "Cappuccino",
            "Café, leite e espuma cremosa.",
            900,
            "./assets/images/cappuccino.jpg"
        );
    }
}
