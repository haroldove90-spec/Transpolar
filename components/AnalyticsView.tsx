import React, { useEffect, useRef } from 'react';
import type { PurchaseOrder } from '../types';

// This global type is expected from the chart.js CDN script
declare const Chart: any;

interface AnalyticsViewProps {
  orders: PurchaseOrder[];
}

// Helper to get week number
const getWeekNumber = (d: Date): number => {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
    return weekNo;
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ orders }) => {
  const weeklyChartRef = useRef<HTMLCanvasElement>(null);
  const monthlyChartRef = useRef<HTMLCanvasElement>(null);
  const chartInstances = useRef<{ weekly?: any; monthly?: any }>({});

  useEffect(() => {
    if (!orders || orders.length === 0) return;

    // --- Process data for Weekly Chart (last 8 weeks) ---
    const weeklyData: { [key: string]: number } = {};
    const today = new Date();
    const eightWeeksAgo = new Date(today.getTime() - (8 * 7 * 24 * 60 * 60 * 1000));

    orders.forEach(order => {
        const orderDate = new Date(order.solicitationDate);
        if (orderDate >= eightWeeksAgo) {
            const year = orderDate.getFullYear();
            const week = getWeekNumber(orderDate);
            const key = `${year}-S${String(week).padStart(2, '0')}`;
            const total = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            weeklyData[key] = (weeklyData[key] || 0) + total;
        }
    });

    const sortedWeeklyKeys = Object.keys(weeklyData).sort();
    const weeklyLabels = sortedWeeklyKeys;
    const weeklyTotals = sortedWeeklyKeys.map(key => weeklyData[key]);

    // --- Process data for Monthly Chart (last 12 months) ---
    const monthlyData: { [key: string]: number } = {};
     const twelveMonthsAgo = new Date();
     twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    
    orders.forEach(order => {
        const orderDate = new Date(order.solicitationDate);
        if(orderDate >= twelveMonthsAgo) {
            const year = orderDate.getFullYear();
            const month = orderDate.getMonth() + 1;
            const key = `${year}-${String(month).padStart(2, '0')}`;
            const total = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            monthlyData[key] = (monthlyData[key] || 0) + total;
        }
    });

    const sortedMonthlyKeys = Object.keys(monthlyData).sort();
    const monthlyLabels = sortedMonthlyKeys.map(key => {
        const [year, month] = key.split('-');
        return new Date(Number(year), Number(month) - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
    });
    const monthlyTotals = sortedMonthlyKeys.map(key => monthlyData[key]);


    // --- Render Charts ---
    const renderChart = (ref: React.RefObject<HTMLCanvasElement>, key: 'weekly' | 'monthly', labels: string[], data: number[], title: string, chartType: 'bar' | 'line') => {
        if (ref.current) {
            if (chartInstances.current[key]) {
                chartInstances.current[key].destroy();
            }
            const ctx = ref.current.getContext('2d');
            chartInstances.current[key] = new Chart(ctx, {
                type: chartType,
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Gasto Total',
                        data: data,
                        backgroundColor: '#3B82F6',
                        borderColor: '#0D2A4C',
                        borderWidth: 2,
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'top' },
                        title: { display: true, text: title, font: { size: 18 } }
                    },
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        }
    }
    
    renderChart(weeklyChartRef, 'weekly', weeklyLabels, weeklyTotals, 'Gasto Total por Semana (Últimas 8 Semanas)', 'bar');
    renderChart(monthlyChartRef, 'monthly', monthlyLabels, monthlyTotals, 'Gasto Total por Mes (Últimos 12 Meses)', 'line');


    return () => {
        if (chartInstances.current.weekly) chartInstances.current.weekly.destroy();
        if (chartInstances.current.monthly) chartInstances.current.monthly.destroy();
    }

  }, [orders]);

  return (
    <div className="space-y-12">
      <h2 className="text-2xl font-bold text-slate-800 border-b pb-2">Análisis de Gastos</h2>
      {orders.length === 0 ? (
         <div className="text-center p-10 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
            <p className="text-slate-500">No hay datos suficientes para generar los gráficos.</p>
         </div>
      ) : (
        <>
            <div className="p-4 bg-white rounded-lg shadow-md">
                <canvas ref={weeklyChartRef}></canvas>
            </div>
            <div className="p-4 bg-white rounded-lg shadow-md">
                <canvas ref={monthlyChartRef}></canvas>
            </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsView;
