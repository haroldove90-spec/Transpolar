import React, { useState, useCallback, useEffect, createRef } from 'react';
import type { ActiveTab, PurchaseOrder } from './types';
import Header from './components/Header';
import PurchaseOrderForm from './components/PurchaseOrderForm';
import FooterTabs from './components/FooterTabs';
import DatabaseView from './components/DatabaseView';
import AnalyticsView from './components/AnalyticsView';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('FORMATO');
  const [formKey, setFormKey] = useState<number>(Date.now());
  const [notification, setNotification] = useState<string | null>(null);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [viewingOrder, setViewingOrder] = useState<PurchaseOrder | null>(null);
  
  const formRef = createRef<HTMLFormElement>();

  useEffect(() => {
    // Seed data on first load if none exists
    storageService.seedInitialData();
    setPurchaseOrders(storageService.getPurchaseOrders());
  }, []);
  
  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleNewOrder = useCallback(() => {
    setViewingOrder(null);
    setFormKey(Date.now());
    setActiveTab('FORMATO');
    showNotification('Formulario listo para una nueva Orden de Compra.');
  }, []);

  const handleSave = useCallback((order: PurchaseOrder) => {
    const updatedOrders = storageService.savePurchaseOrder(order);
    setPurchaseOrders(updatedOrders);
    showNotification('Orden de compra guardada exitosamente.');
    setViewingOrder(null); // Clear viewing mode
    setActiveTab('BASE DE DATOS'); // Switch to DB view after saving
  }, []);
  
  const handlePdf = useCallback(() => {
    showNotification('Generando PDF...');
    setTimeout(() => window.print(), 500);
  }, []);

  const handleViewOrder = useCallback((order: PurchaseOrder) => {
    setViewingOrder(order);
    setActiveTab('FORMATO');
  }, []);
  
  const handleSaveTrigger = () => {
    formRef.current?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  };

  const renderContent = () => {
    const isViewMode = viewingOrder !== null;
    const initialFolio = isViewMode ? viewingOrder.folio : storageService.getNextFolio();

    switch (activeTab) {
      case 'FORMATO':
        return (
          <PurchaseOrderForm 
            ref={formRef} 
            key={formKey} 
            onSave={handleSave} 
            initialFolio={initialFolio}
            initialData={viewingOrder}
            viewMode={isViewMode}
            onGeneratePdf={handlePdf}
          />
        );
      case 'BASE DE DATOS':
        return <DatabaseView orders={purchaseOrders} onViewOrder={handleViewOrder} />;
      case 'EVALUACION_SEMESTRE_1':
        return <AnalyticsView orders={purchaseOrders} />;
      case 'EVALUACION_SEMESTRE_2':
        return <AnalyticsView orders={purchaseOrders} />;
      case 'EVALUACION_SEMESTRE_3':
        return <AnalyticsView orders={purchaseOrders} />;
      default:
        return <p>Vista no encontrada</p>;
    }
  };

  return (
    <div className="bg-slate-200 min-h-screen flex flex-col items-center justify-center p-4 print:p-0">
      {notification && (
        <div className="fixed top-5 right-5 bg-blue-600 text-white py-2 px-4 rounded-lg shadow-lg z-50 animate-pulse">
          {notification}
        </div>
      )}
      <div className="w-full max-w-7xl bg-white shadow-2xl rounded-lg overflow-hidden print:shadow-none print:rounded-none print-container">
        <Header 
          onNewOrder={handleNewOrder} 
          onPdf={handlePdf} 
          onSaveTrigger={handleSaveTrigger}
          isViewMode={viewingOrder !== null}
        />
        <main className="p-6 md:p-8">
          {renderContent()}
        </main>
        <FooterTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </div>
  );
};

export default App;