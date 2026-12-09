
export class OrderLifecycleView {

    constructor(document) {
        this.document = document;
    }

    formatCurrency(value) {

        return (value / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    update(data) {

        this.updateDashboard(data.dashboard);

        this.updateStatus(data);

        this.updateTimeline(data.status);

        this.updateButtons(data);

        this.updateEditing(data.editable);

        this.updateHistory(data.salesHistory);

        this.updateSoundButton(data.soundEnabled);
    }

    // ========================================
    // DASHBOARD
    // ========================================

    updateDashboard(data) {

        this.document.getElementById(
            "total-revenue"
        ).textContent = this.formatCurrency(
            data.totalRevenue
        );

        this.document.getElementById(
            "total-sales"
        ).textContent = data.totalSales;

        this.document.getElementById(
            "pending-orders"
        ).textContent = data.pendingOrders;
    }

    // ========================================
    // STATUS E IDENTIFICAÇÃO
    // ========================================

    updateStatus(data) {

        const status = this.document.getElementById(
            "current-status"
        );

        status.textContent = data.statusLabel;

        status.className =
            `current-status ${data.status}`;

        const orderNumber = this.document.getElementById(
            "order-number"
        );

        orderNumber.textContent = data.orderId

            ? `Pedido #${String(data.orderId).padStart(3, "0")}`

            : "Novo pedido";
    }

    // ========================================
    // LINHA DO TEMPO
    // ========================================

    updateTimeline(status) {

        const states = [
            "waiting",
            "preparing",
            "ready",
            "delivered"
        ];

        const currentIndex = states.indexOf(status);

        const items = this.document.querySelectorAll(
            ".timeline-item"
        );

        items.forEach(item => {

            const itemIndex = states.indexOf(
                item.dataset.state
            );

            item.classList.toggle(
                "active",
                item.dataset.state === status
            );

            item.classList.toggle(
                "completed",
                currentIndex >= 0 &&
                itemIndex < currentIndex
            );
        });
    }

    // ========================================
    // BOTÕES DE AÇÃO
    // ========================================

    updateButtons(data) {

        const actions = data.allowedActions;

        this.document.getElementById(
            "prepare-button"
        ).disabled = (
            !actions.includes("prepare") ||
            !data.preview.drinkType
        );

        this.document.getElementById(
            "ready-button"
        ).disabled = !actions.includes("markReady");

        this.document.getElementById(
            "finish-button"
        ).disabled = !actions.includes("finish");

        this.document.getElementById(
            "cancel-button"
        ).disabled = !actions.includes("cancel");

        this.document.getElementById(
            "undo-button"
        ).disabled = !data.canUndo;

        this.document.getElementById(
            "new-order-button"
        ).disabled = (
            data.status !== "delivered" &&
            data.status !== "cancelled"
        );
    }

    // ========================================
    // BLOQUEAR EDIÇÃO DURANTE O PREPARO
    // ========================================

    updateEditing(editable) {

        const controls = this.document.querySelectorAll(
            '.drink-card, [data-extra], input[name="discount"]'
        );

        controls.forEach(control => {
            control.disabled = !editable;
        });
    }

    // ========================================
    // HISTÓRICO DE VENDAS
    // ========================================

    updateHistory(sales) {

        const tbody = this.document.getElementById(
            "sales-history"
        );

        tbody.replaceChildren();

        if (sales.length === 0) {

            const row = this.document.createElement("tr");

            const cell = this.document.createElement("td");

            cell.colSpan = 5;
            cell.className = "empty-history";

            cell.textContent =
                "Nenhuma venda realizada até o momento.";

            row.appendChild(cell);
            tbody.appendChild(row);

            return;
        }

        sales.forEach(sale => {

            const row = this.document.createElement("tr");

            const values = [

                `#${String(sale.id).padStart(3, "0")}`,

                sale.description,

                this.formatCurrency(sale.discount),

                this.formatCurrency(sale.total),

                "Entregue"
            ];

            values.forEach(value => {

                const cell = this.document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });
    }

    // ========================================
    // BOTÃO DE SOM
    // ========================================

    updateSoundButton(enabled) {

        const button = this.document.getElementById(
            "sound-button"
        );

        button.textContent = enabled ? "🔊" : "🔇";

        button.setAttribute(
            "aria-pressed",
            String(enabled)
        );

        button.title = enabled
            ? "Desativar som"
            : "Ativar som";
    }
}
