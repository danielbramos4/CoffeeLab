
import { Drink } from "./Drink.js";

export class Mocha extends Drink {

    constructor() {
        super(
            "mocha",
            "Mocha",
            "Café com leite e chocolate.",
            1200,
            "./assets/images/mocha.jpg"
        );
    }
}
