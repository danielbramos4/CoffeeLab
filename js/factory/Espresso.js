
import { Drink } from "./Drink.js";

export class Espresso extends Drink {

    constructor() {
        super(
            "espresso",
            "Espresso",
            "Café intenso e encorpado.",
            500,
            "./assets/images/espresso.jpg"
        );
    }
}
