import React, { useState, useMemo, forwardRef, useEffect } from 'react';
import type { PurchaseOrder, PurchaseOrderItem } from '../types';
import CalendarIcon from './icons/CalendarIcon';
import TrashIcon from './icons/TrashIcon';

// This global type is expected from the xlsx CDN script
declare const XLSX: any;

const initialItem: PurchaseOrderItem = { id: Date.now(), quantity: 1, description: '', unitPrice: 0.00 };

const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

const createInitialOrderState = (folio: string): PurchaseOrder => ({
  folio: folio,
  area: '',
  authorizedBuyer: 'ANGBDGR',
  provider: '',
  invoiceType: '',
  solicitationDate: getTodayString(),
  paymentDeadline: '',
  reference: '',
  company: 'TRANSPORTES LÁRRAGA S.A. DE C.V.',
  items: [initialItem],
});

interface LabeledInputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement> {
  label: string;
  id: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
}

const LabeledInput: React.FC<LabeledInputProps> = ({ label, id, children, icon, ...props }) => (
    <div className="flex flex-col">
        <label htmlFor={id} className="text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">{label}</label>
        <div className="relative">
            {children ? (
                 <select id={id} name={id} {...props} className={`w-full p-2 border border-gray-300 rounded-md bg-slate-100 text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition disabled:bg-gray-200 disabled:cursor-not-allowed ${icon ? 'pr-10' : ''}`}>{children}</select>
            ) : (
                <input id={id} name={id} {...props} className={`w-full p-2 border border-gray-300 rounded-md bg-slate-100 text-black focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition disabled:bg-gray-200 disabled:cursor-not-allowed ${icon ? 'pr-10' : ''}`} />
            )}
            {icon && <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">{icon}</div>}
        </div>
    </div>
);

interface PurchaseOrderFormProps {
    onSave: (order: PurchaseOrder) => void;
    initialFolio: string;
    initialData?: PurchaseOrder | null;
    viewMode: boolean;
    onGeneratePdf: () => void;
}

type FormErrors = Partial<Record<keyof Omit<PurchaseOrder, 'items'>, string>> & {
    items?: Record<number, Partial<Record<keyof Omit<PurchaseOrderItem, 'id'>, string>>>
};

const PurchaseOrderForm = forwardRef<HTMLFormElement, PurchaseOrderFormProps>(({ onSave, initialFolio, initialData, viewMode, onGeneratePdf }, ref) => {
  const [order, setOrder] = useState<PurchaseOrder>(createInitialOrderState(initialFolio));
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (initialData) {
      setOrder(initialData);
    } else {
      setOrder(createInitialOrderState(initialFolio));
    }
  }, [initialData, initialFolio]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setOrder(prev => ({ ...prev, [id]: value }));
     if (errors[id as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [id]: undefined }));
    }
  };

  const handleItemChange = (itemId: number, field: keyof Omit<PurchaseOrderItem, 'id'>, value: string | number) => {
    setOrder(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      )
    }));
  };

  const addNewItem = () => {
    setOrder(prev => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), quantity: 1, description: '', unitPrice: 0 }]
    }));
  };
  
  const removeItem = (itemId: number) => {
    setOrder(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };
  
  const grandTotal = useMemo(() => {
    return order.items.reduce((total, item) => total + (Number(item.quantity) * Number(item.unitPrice)), 0);
  }, [order.items]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = { items: {} };
    if (!order.area.trim()) newErrors.area = 'Área es requerida';
    if (!order.provider.trim()) newErrors.provider = 'Proveedor es requerido';
    if (!order.paymentDeadline) newErrors.paymentDeadline = 'Fecha límite de pago es requerida';
    if (!order.solicitationDate) newErrors.solicitationDate = 'Fecha de solicitud es requerida';

    order.items.forEach(item => {
        if (Number(item.quantity) <= 0 && !item.description.trim() && Number(item.unitPrice) <= 0 && order.items.length > 1) return;
        const itemErrors: Partial<Record<keyof Omit<PurchaseOrderItem, 'id'>, string>> = {};
        if (!item.description.trim()) itemErrors.description = 'Descripción es requerida.';
        if (Number(item.quantity) <= 0) itemErrors.quantity = 'Cantidad > 0.';
        if (Number(item.unitPrice) <= 0) itemErrors.unitPrice = 'Precio > 0.';
        if (Object.keys(itemErrors).length > 0) {
            if (!newErrors.items) newErrors.items = {};
            newErrors.items[item.id] = itemErrors;
        }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 1 && Object.keys(newErrors.items ?? {}).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (viewMode) return;
    if (validateForm()) {
        onSave({...order, folio: initialFolio }); // Ensure the folio is the latest generated one
    }
  };

  const handleExcelExport = () => {
    const mainData = [
        { "Campo": "Folio", "Valor": order.folio },
        { "Campo": "Área", "Valor": order.area },
        { "Campo": "Comprador Autorizado", "Valor": order.authorizedBuyer },
        { "Campo": "Proveedor", "Valor": order.provider },
        { "Campo": "Fecha de Solicitud", "Valor": order.solicitationDate },
        { "Campo": "Fecha Límite de Pago", "Valor": order.paymentDeadline },
        { "Campo": "COT/Referencia", "Valor": order.reference },
        { "Campo": "Empresa", "Valor": order.company },
    ];

    const itemsData = order.items.map(item => ({
        "Cantidad": item.quantity,
        "Nombre del Producto o Servicio": item.description,
        "Precio Unitario": item.unitPrice,
        "Total": item.quantity * item.unitPrice
    }));
    
    itemsData.push({
        "Cantidad": "",
        "Nombre del Producto o Servicio": "",
        "Precio Unitario": "GRAN TOTAL",
        "Total": grandTotal
    });

    const mainWorksheet = XLSX.utils.json_to_sheet(mainData);
    const itemsWorksheet = XLSX.utils.json_to_sheet(itemsData);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, mainWorksheet, "Detalles Generales");
    XLSX.utils.book_append_sheet(workbook, itemsWorksheet, "Ítems");
    
    XLSX.writeFile(workbook, `OC_${order.folio}.xlsx`);
  };

  return (
    <form ref={ref} onSubmit={handleSubmit} className="space-y-8">
      <div className="flex justify-between items-center border-b pb-2">
        <h2 className="text-xl font-bold text-gray-700">RGP-364 CONTROL DE COMPRAS GENERALES</h2>
        {viewMode && (
          <div className="flex items-center space-x-2 print:hidden">
            <button type="button" onClick={onGeneratePdf} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-md transition duration-300">
              Descargar PDF
            </button>
            <button type="button" onClick={handleExcelExport} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded-md transition duration-300">
              Exportar a Excel
            </button>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
         <div className="flex flex-col gap-y-6">
           <LabeledInput label="Folio" id="folio" value={order.folio} readOnly disabled />
           <LabeledInput label="Área" id="area" value={order.area} onChange={handleInputChange} required disabled={viewMode} />
           {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area}</p>}
           <LabeledInput as="select" label="Proveedor" id="provider" value={order.provider} onChange={handleInputChange} required disabled={viewMode}>
                <option value="">Seleccione un proveedor</option>
                <option value="OFFICE DEPOT">OFFICE DEPOT</option>
                <option value="GRAINGER">GRAINGER</option>
                <option value="AUTOZONE">AUTOZONE</option>
                <option value="HOME DEPOT">HOME DEPOT</option>
                <option value="TRANSPORTES CASTORES">TRANSPORTES CASTORES</option>
            </LabeledInput>
            {errors.provider && <p className="text-red-500 text-xs mt-1">{errors.provider}</p>}
             <LabeledInput label="COT/Referencia" id="reference" value={order.reference} onChange={handleInputChange} disabled={viewMode} />
         </div>
         <div className="flex flex-col gap-y-6">
            <LabeledInput label="Empresa" id="company" value={order.company} readOnly disabled />
            <LabeledInput label="Comprador Autorizado" id="authorizedBuyer" value={order.authorizedBuyer} onChange={handleInputChange} disabled={viewMode} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <LabeledInput label="Fecha de Solicitud" id="solicitationDate" value={order.solicitationDate} onChange={handleInputChange} type="date" required icon={<CalendarIcon />} disabled={viewMode} />
              <LabeledInput label="Fecha Límite de Pago" id="paymentDeadline" value={order.paymentDeadline} onChange={handleInputChange} type="date" required icon={<CalendarIcon />} disabled={viewMode} />
            </div>
             {errors.solicitationDate && <p className="text-red-500 text-xs mt-1">{errors.solicitationDate}</p>}
             {errors.paymentDeadline && <p className="text-red-500 text-xs mt-1">{errors.paymentDeadline}</p>}
         </div>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-[#0D2A4C] text-white">
            <tr>
              <th className="text-center font-semibold uppercase p-3 w-16">#</th>
              <th className="text-center font-semibold uppercase p-3 w-32">Cantidad</th>
              <th className="text-left font-semibold uppercase p-3">Nombre del Producto o Servicio</th>
              <th className="text-right font-semibold uppercase p-3 w-48">Precio Unitario</th>
              <th className="text-right font-semibold uppercase p-3 w-48">Total</th>
              <th className="text-center font-semibold p-3 w-16 print:hidden"></th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => {
              const total = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
              return (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="text-center p-2">{index + 1}</td>
                  <td className="p-2"><input type="number" value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', Number(e.target.value))} className="w-full p-2 border rounded-md text-center bg-slate-100 text-black" min="1" disabled={viewMode} /></td>
                  <td className="p-2"><input type="text" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} className="w-full p-2 border rounded-md bg-slate-100 text-black" placeholder="Descripción..." disabled={viewMode} /></td>
                  <td className="p-2"><input type="number" value={item.unitPrice} onChange={(e) => handleItemChange(item.id, 'unitPrice', Number(e.target.value))} className="w-full p-2 border rounded-md text-right bg-slate-100 text-black" placeholder="0.00" step="0.01" min="0" disabled={viewMode} /></td>
                  <td className="p-2 text-right font-medium pr-4">{total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
                  <td className="p-2 text-center print:hidden">
                    {!viewMode && order.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700 p-1"><TrashIcon /></button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between items-start">
        {!viewMode && (
            <button type="button" onClick={addNewItem} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition duration-300 print:hidden">
                + Añadir Fila
            </button>
        )}
         <div className="flex-grow"></div>
        <div className="text-right">
            <div className="text-2xl font-bold text-gray-800">
                <span>GRAN TOTAL: </span>
                <span>{grandTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</span>
            </div>
        </div>
      </div>
    </form>
  );
});

export default PurchaseOrderForm;