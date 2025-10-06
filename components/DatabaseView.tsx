import React, { useState, useMemo } from 'react';
import type { PurchaseOrder } from '../types';

interface DatabaseViewProps {
  orders: PurchaseOrder[];
  onViewOrder: (order: PurchaseOrder) => void;
}

const DatabaseView: React.FC<DatabaseViewProps> = ({ orders, onViewOrder }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = useMemo(() => {
    const sortedOrders = [...orders].sort((a, b) => b.folio.localeCompare(a.folio));
    if (!searchTerm) {
      return sortedOrders;
    }
    return sortedOrders.filter(order =>
      order.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.authorizedBuyer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [orders, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Base de Datos de Órdenes de Compra</h2>
        <input
          type="text"
          placeholder="Buscar por Folio, Proveedor, Comprador..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#0D2A4C] text-white">
              <tr>
                <th className="text-left font-semibold p-3">Folio</th>
                <th className="text-left font-semibold p-3">Fecha Solicitud</th>
                <th className="text-left font-semibold p-3">Proveedor</th>
                <th className="text-right font-semibold p-3">Gran Total</th>
                <th className="text-center font-semibold p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => {
                   const grandTotal = order.items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
                   return (
                    <tr key={order.folio} className="border-b hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-700">{order.folio}</td>
                      <td className="p-3 text-slate-600">{order.solicitationDate}</td>
                      <td className="p-3 text-slate-600">{order.provider}</td>
                      <td className="p-3 text-right font-semibold text-slate-800">
                        {grandTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                      </td>
                      <td className="p-3 text-center">
                        <button 
                          onClick={() => onViewOrder(order)}
                          className="bg-blue-600 text-white font-bold py-1 px-3 rounded-md hover:bg-blue-700 transition duration-300"
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                   )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-500">
                    No se encontraron órdenes de compra.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DatabaseView;
