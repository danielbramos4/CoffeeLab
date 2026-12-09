
// ========================================
// IMPORTAÇÕES
// ========================================

import { DependencyContainer } from "./injection/DependencyContainer.js";

import { LocalStorageRepository } from "./storage/LocalStorageRepository.js";

// ========================================
// 1. SERVIÇO DE ARMAZENAMENTO
// ========================================

const storage = new LocalStorageRepository(
    () => window.localStorage
);

// ========================================
// 2. INICIALIZAÇÃO DA APLICAÇÃO
// ========================================

const facade = DependencyContainer.createApplication(
    document,
    storage
);

// ========================================
// 3. EVENTOS DO CARDÁPIO
// ========================================

document.querySelectorAll(".drink-card")
    .forEach(card => {

        card.addEventListener("click", () => {

            facade.selectDrink(
                card.dataset.drink
            );
        });
    });

// ========================================
// 4. EVENTOS DOS INGREDIENTES
// ========================================

document.querySelectorAll("[data-extra]")
    .forEach(input => {

        input.addEventListener("change", () => {

            facade.setExtra(
                input.dataset.extra,
                input.checked
            );
        });
    });

// ========================================
// 5. EVENTOS DOS DESCONTOS
// ========================================

document.querySelectorAll('input[name="discount"]')
    .forEach(input => {

        input.addEventListener("change", () => {

            if (input.checked) {

                facade.setDiscount(
                    input.value
                );
            }
        });
    });

// ========================================
// 6. BOTÕES DE AÇÃO
// ========================================

const actions = {

    "prepare-button": () => facade.prepareOrder(),

    "ready-button": () => facade.markReady(),

    "finish-button": () => facade.finishOrder(),

    "cancel-button": () => facade.cancelOrder(),

    "undo-button": () => facade.undo(),

    "new-order-button": () => facade.newOrder(),

    "sound-button": () => facade.toggleSound()
};

// ========================================
// 7. REGISTRAR EVENTOS DOS BOTÕES
// ========================================

Object.entries(actions).forEach(([id, action]) => {

    document.getElementById(id)
        .addEventListener("click", action);
});

// ========================================
// 8. INICIALIZAÇÃO CONCLUÍDA
// ========================================

console.log("CoffeeLab iniciado com sucesso!");

console.table({

    Singleton: "Inicializado",

    Factory: "Inicializado",

    Decorator: "Inicializado",

    Strategy: "Inicializado",

    State: "Inicializado",

    Observer: "Inicializado",

    Command: "Inicializado",

    Facade: "Inicializado",

    DependencyInjection: "Inicializado"
});

console.log("LocalStorage configurado.");

console.log("Interface conectada com sucesso!");
