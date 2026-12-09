
import { DiscountStrategy } from "./DiscountStrategy.js";

export class LoyaltyDiscountStrategy extends DiscountStrategy {

    getName() {
        return "Cliente fidelidade";
    }

    getPercentage() {
        return 10;
    }
}
