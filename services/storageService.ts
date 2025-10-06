import type { PurchaseOrder, PurchaseOrderItem } from '../types';

const PO_STORAGE_KEY = 'transpolar_purchase_orders_v2';
const SEED_FLAG_KEY = 'transpolar_data_seeded_v2';

class StorageService {

    getPurchaseOrders(): PurchaseOrder[] {
        try {
            const data = localStorage.getItem(PO_STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Failed to parse purchase orders from localStorage", error);
            return [];
        }
    }

    savePurchaseOrder(order: PurchaseOrder): PurchaseOrder[] {
        const orders = this.getPurchaseOrders();
        const existingIndex = orders.findIndex(o => o.folio === order.folio);
        if (existingIndex > -1) {
            orders[existingIndex] = order;
        } else {
            orders.push(order);
        }
        localStorage.setItem(PO_STORAGE_KEY, JSON.stringify(orders));
        return orders;
    }

    getNextFolio(): string {
        const orders = this.getPurchaseOrders();
        const year = new Date().getFullYear();
        
        if (orders.length === 0) {
            return `OC-${year}-001`;
        }

        const maxFolioNum = orders
            .map(o => {
                const parts = o.folio.split('-');
                if (parts.length === 3 && parts[0] === 'OC' && parts[1] === String(year)) {
                    return parseInt(parts[2], 10);
                }
                return 0;
            })
            .reduce((max, num) => Math.max(max, num), 0);

        const nextNum = maxFolioNum + 1;
        const paddedCounter = String(nextNum).padStart(3, '0');

        return `OC-${year}-${paddedCounter}`;
    }

    seedInitialData(): void {
        if (localStorage.getItem(SEED_FLAG_KEY)) {
            return;
        }

        const year = new Date().getFullYear();
        const sampleOrders: PurchaseOrder[] = [];

        const providers = ["OFFICE DEPOT", "GRAINGER", "AUTOZONE", "HOME DEPOT", "TRANSPORTES CASTORES"];
        const areas = ["Mantenimiento", "Operaciones", "Administración", "Logística", "TI"];
        const buyers = ["ANGBDGR", "JPEREZ", "MGOMEZ", "LMTZ"];
        const items = [
            { desc: "Cajas de cartón corrugado", price: 15.50 },
            { desc: "Aceite lubricante para motor 15W-40", price: 120.00 },
            { desc: "Juego de llaves Allen", price: 350.75 },
            { desc: "Servicio de flete local", price: 1500.00 },
            { desc: "Paquete de 500 hojas blancas", price: 95.00 },
            { desc: "Filtro de aire para camión", price: 450.00 },
            { desc: "Chaleco de seguridad reflectante", price: 180.00 },
            { desc: "Cinta de empaque industrial", price: 45.50 },
            { desc: "Tornillos de acero inoxidable 1/4", price: 2.50 },
            { desc: "Limpiador multiusos biodegradable", price: 85.00 },
        ];

        for (let i = 1; i <= 10; i++) {
            const numItems = Math.floor(Math.random() * 4) + 1;
            const orderItems: PurchaseOrderItem[] = [];
            for(let j = 0; j < numItems; j++) {
                const randomItem = items[Math.floor(Math.random() * items.length)];
                orderItems.push({
                    id: Date.now() + i + j,
                    quantity: Math.floor(Math.random() * 20) + 1,
                    description: randomItem.desc,
                    unitPrice: randomItem.price
                });
            }

            const solicitationDate = new Date();
            solicitationDate.setDate(solicitationDate.getDate() - Math.floor(Math.random() * 60)); // within last 2 months
            const paymentDeadline = new Date(solicitationDate);
            paymentDeadline.setDate(paymentDeadline.getDate() + 30);


            sampleOrders.push({
                folio: `OC-${year}-${String(i).padStart(3, '0')}`,
                area: areas[Math.floor(Math.random() * areas.length)],
                authorizedBuyer: buyers[Math.floor(Math.random() * buyers.length)],
                provider: providers[Math.floor(Math.random() * providers.length)],
                invoiceType: 'Factura',
                solicitationDate: solicitationDate.toISOString().split('T')[0],
                paymentDeadline: paymentDeadline.toISOString().split('T')[0],
                reference: `COT-${Math.floor(Math.random() * 1000)}`,
                company: 'TRANSPORTES LÁRRAGA S.A. DE C.V.',
                items: orderItems
            });
        }
        
        localStorage.setItem(PO_STORAGE_KEY, JSON.stringify(sampleOrders));
        localStorage.setItem(SEED_FLAG_KEY, 'true');
    }
}

export const storageService = new StorageService();
