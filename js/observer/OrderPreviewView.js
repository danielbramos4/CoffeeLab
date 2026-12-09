
export class OrderPreviewView {

    constructor(document) {
        this.document = document;
    }

    formatCurrency(value) {

        return (value / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    // ========================================
    // RECEBER NOTIFICAÇÕES DA FACADE
    // ========================================

    update(snapshot) {

        const data = snapshot.preview ?? snapshot;

        this.updateSelectedDrink(data);

        this.updateExtras(data);

        this.updateDiscount(data);

        this.updateOrderSummary(data);
    }

    // ========================================
    // DESTACAR BEBIDA SELECIONADA
    // ========================================

    updateSelectedDrink(data) {

        const cards = this.document.querySelectorAll(
            ".drink-card"
        );

        cards.forEach(card => {

            const selected =
                card.dataset.drink === data.drinkType;

            card.classList.toggle(
                "selected",
                selected
            );

            card.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });
    }

    // ========================================
    // ATUALIZAR INGREDIENTES
    // ========================================

    updateExtras(data) {

        const inputs = this.document.querySelectorAll(
            "[data-extra]"
        );

        inputs.forEach(input => {

            input.checked = data.extras.includes(
                input.dataset.extra
            );
        });
    }

    // ========================================
    // ATUALIZAR DESCONTO
    // ========================================

    updateDiscount(data) {

        const inputs = this.document.querySelectorAll(
            'input[name="discount"]'
        );

        inputs.forEach(input => {

            input.checked =
                input.value === data.discountType;
        });
    }

    // ========================================
    // ATUALIZAR RESUMO DO PEDIDO
    // ========================================

    updateOrderSummary(data) {

        this.document.getElementById(
            "selected-drink"
        ).textContent = data.name;

        this.document.getElementById(
            "order-description"
        ).textContent = data.description;

        this.document.getElementById(
            "drink-price"
        ).textContent = this.formatCurrency(
            data.basePrice
        );

        this.document.getElementById(
            "extras-price"
        ).textContent = this.formatCurrency(
            data.extrasPrice
        );

        this.document.getElementById(
            "subtotal-price"
        ).textContent = this.formatCurrency(
            data.subtotal
        );

        this.document.getElementById(
            "discount-price"
        ).textContent = this.formatCurrency(
            data.discount
        );

        this.document.getElementById(
            "order-total"
        ).textContent = this.formatCurrency(
            data.total
        );

        this.updatePreviewImage(data);
    }

    // ========================================
    // EXIBIR IMAGEM DA BEBIDA SELECIONADA
    // ========================================

    updatePreviewImage(data) {

        const preview = this.document.querySelector(
            ".preview-icon"
        );

        preview.replaceChildren();

        if (!data.image) {

            preview.textContent = "☕";

            return;
        }

        const image = this.document.createElement("img");

        image.src = data.image;
        image.alt = data.name;
        image.className = "selected-drink-image";

        preview.appendChild(image);
    }
}
