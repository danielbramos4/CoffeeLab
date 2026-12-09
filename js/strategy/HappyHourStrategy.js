
import { DiscountStrategy } from "./DiscountStrategy.js";

export class HappyHourStrategy extends DiscountStrategy {

    getName() {
        return "Happy Hour";
    }

    getPercentage() {
        return 20;
    }
}
