
import { Drink } from "./Drink.js";

export class Latte extends Drink {

    constructor() {
        super(
            "latte",
            "Latte",
            "Espresso suave com leite.",
            1000,
            "./assets/images/latte.jpg"
        );
    }
}
