
export class CoffeeShop {

    static #instance = null;

    #totalRevenue = 0;
    #salesHistory = [];
    #pendingOrders = new Set();
    #orderCounter = 0;
    #storage;

    constructor(storage = null) {

        if (CoffeeShop.#instance) {
            return CoffeeShop.#instance;
        }

        // Dependency Injection
        this.#storage = storage;

        this.#restoreData();

        CoffeeShop.#instance = this;
    }

    // ========================================
    // SINGLETON
    // ========================================

    static getInstance(storage = null) {

        if (!CoffeeShop.#instance) {

            CoffeeShop.#instance =
                new CoffeeShop(storage);
        }

        return CoffeeShop.#instance;
    }

    // ========================================
    // RECUPERAR DADOS SALVOS
    // ========================================

    #restoreData() {

        if (!this.#storage) {
            return;
        }

        const data = this.#storage.load("shop");

        if (!data) {
            return;
        }

        const validStructure =

            data.version === 1 &&

            Number.isSafeInteger(data.orderCounter) &&

            data.orderCounter >= 0 &&

            Array.isArray(data.salesHistory);

        if (!validStructure) {

            console.warn(
                "Dados da cafeteria inválidos."
            );

            return;
        }

        const ids = new Set();

        let revenue = 0;

        // Validar o histórico antes de restaurar
        for (const sale of data.salesHistory) {

            if (

                !sale ||

                !Number.isSafeInteger(sale.id) ||

                sale.id <= 0 ||

                sale.id > data.orderCounter ||

                ids.has(sale.id) ||

                typeof sale.description !== "string" ||

                !Number.isSafeInteger(sale.discount) ||

                sale.discount < 0 ||

                !Number.isSafeInteger(sale.total) ||

                sale.total < 0 ||

                sale.status !== "delivered"

            ) {

                console.warn(
                    "Histórico de vendas inválido."
                );

                return;
            }

            ids.add(sale.id);

            revenue += sale.total;

            if (!Number.isSafeInteger(revenue)) {

                console.warn(
                    "Faturamento armazenado inválido."
                );

                return;
            }
        }

        this.#orderCounter = data.orderCounter;

        this.#salesHistory = data.salesHistory.map(
            sale => ({ ...sale })
        );

        this.#totalRevenue = revenue;
    }

    // ========================================
    // SALVAR DADOS
    // ========================================

    #saveData() {

        if (!this.#storage) {
            return;
        }

        this.#storage.save("shop", {

            version: 1,

            orderCounter: this.#orderCounter,

            salesHistory: this.getSalesHistory()
        });
    }

    // ========================================
    // CRIAR PEDIDO
    // ========================================

    createOrder() {

        if (
            this.#orderCounter >= Number.MAX_SAFE_INTEGER
        ) {
            throw new Error(
                "Limite de identificadores atingido."
            );
        }

        this.#orderCounter++;

        const orderId = this.#orderCounter;

        this.#pendingOrders.add(orderId);

        this.#saveData();

        return orderId;
    }

    // ========================================
    // REGISTRAR VENDA
    // ========================================

    completeSale(order) {

        if (!this.#pendingOrders.has(order.id)) {

            throw new Error(
                "Pedido pendente não encontrado."
            );
        }

        if (
            !Number.isSafeInteger(order.total) ||
            order.total < 0 ||
            !Number.isSafeInteger(order.discount) ||
            order.discount < 0 ||
            typeof order.description !== "string"
        ) {

            throw new Error(
                "Dados da venda inválidos."
            );
        }

        const newRevenue =
            this.#totalRevenue + order.total;

        if (!Number.isSafeInteger(newRevenue)) {

            throw new Error(
                "Limite de faturamento atingido."
            );
        }

        const sale = {

            id: order.id,

            description: order.description,

            discount: order.discount,

            total: order.total,

            status: "delivered",

            date: new Date().toISOString()
        };

        this.#salesHistory.push(sale);

        this.#totalRevenue = newRevenue;

        this.#pendingOrders.delete(order.id);

        this.#saveData();
    }

    // ========================================
    // CANCELAR PEDIDO
    // ========================================

    cancelOrder(orderId) {

        if (!this.#pendingOrders.has(orderId)) {

            throw new Error(
                "Pedido pendente não encontrado."
            );
        }

        this.#pendingOrders.delete(orderId);

        this.#saveData();
    }

    // ========================================
    // FATURAMENTO
    // ========================================

    getTotalRevenue() {
        return this.#totalRevenue;
    }

    // ========================================
    // QUANTIDADE DE VENDAS
    // ========================================

    getTotalSales() {
        return this.#salesHistory.length;
    }

    // ========================================
    // PEDIDOS PENDENTES
    // ========================================

    getPendingOrders() {
        return this.#pendingOrders.size;
    }

    // ========================================
    // HISTÓRICO DE VENDAS
    // ========================================

    getSalesHistory() {

        return this.#salesHistory.map(
            sale => ({ ...sale })
        );
    }

    // ========================================
    // INDICADORES DO DASHBOARD
    // ========================================

    getDashboardData() {

        return {

            totalRevenue: this.getTotalRevenue(),

            totalSales: this.getTotalSales(),

            pendingOrders: this.getPendingOrders()
        };
    }
}
