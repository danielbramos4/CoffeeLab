
import { DiscountStrategy } from "./DiscountStrategy.js";

export class NormalPriceStrategy extends DiscountStrategy {

    getName() {
        return "Preço normal";
    }

    getPercentage() {
        return 0;
    }
}
