import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Calculator, Building2, Package, Grid3X3, FileText, ArrowLeft, Eye, Printer } from 'lucide-react';
import { calculateSlabMaterials } from '../utils/mockCalculations';

const CalculatorPage = () => {
  const [measurements, setMeasurements] = useState({
    longSide: '',
    longSideUnit: 'meters',
    shortSide: '',
    shortSideUnit: 'meters'
  });
  
  const [discount, setDiscount] = useState('0.0');
  
  const [results, setResults] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  
  // Quotation state
  const [showQuotationDialog, setShowQuotationDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [clientData, setClientData] = useState({
    name: '',
    project: ''
  });

  const handleInputChange = (field, value) => {
    setMeasurements(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCalculate = async () => {
    if (!measurements.longSide || !measurements.shortSide) {
      alert('Por favor ingresa ambas medidas de la losa');
      return;
    }

    setIsCalculating(true);
    
    // Convert to meters for calculations
    const longSideMeters = measurements.longSideUnit === 'centimeters' 
      ? parseFloat(measurements.longSide) / 100 
      : parseFloat(measurements.longSide);
    
    const shortSideMeters = measurements.shortSideUnit === 'centimeters' 
      ? parseFloat(measurements.shortSide) / 100 
      : parseFloat(measurements.shortSide);

    try {
      const discountPercentage = discount ? parseFloat(discount) : 0;
      const calculationResults = await calculateSlabMaterials(longSideMeters, shortSideMeters, discountPercentage);
      setResults(calculationResults);
    } catch (error) {
      console.error('Error calculating materials:', error);
      alert('Error en el cálculo. Por favor intenta de nuevo.');
    } finally {
      setIsCalculating(false);
    }
  };

  const resetCalculator = () => {
    setMeasurements({
      longSide: '',
      longSideUnit: 'meters',
      shortSide: '',
      shortSideUnit: 'meters'
    });
    setDiscount('0.0');
    setResults(null);
  };

  const handleDiscountChange = (value) => {
    const numValue = parseFloat(value);
    if (value === '' || (numValue >= 0 && numValue <= 10)) {
      setDiscount(value);
    }
  };

  const handleClientDataChange = (field, value) => {
    setClientData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePreviewQuotation = () => {
    if (!clientData.name.trim() || !clientData.project.trim()) {
      alert('Por favor completa el nombre del cliente y la obra');
      return;
    }
    
    setShowQuotationDialog(false);
    setShowPreviewDialog(true);
  };

  const handleBackToForm = () => {
    setShowPreviewDialog(false);
    setShowQuotationDialog(true);
  };

  const handleMobileQuotation = () => {
    // Create enhanced mobile-optimized view with better highlighting
    const mobileWindow = window.open('', '_blank');
    
    // Get current date
    const currentDate = new Date().toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'long', 
      year: 'numeric'
    });
    
    // Calculate values
    const area = results.area;
    const totalPrice = results.totalPrice;
    const pricePerM2 = results.pricePerM2;
    const hasDiscount = results.discountPercentage > 0;
    
    mobileWindow.document.write(`
      <html>
        <head>
          <title>Cotización Dumari - ${clientData.name}</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: Arial, sans-serif; 
              margin: 0;
              padding: 8px; 
              background: white;
              color: #1f2937;
              line-height: 1.2;
            }
            /* Encabezado removido */
            
            /* Company Header */
            .company-header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin-bottom: 12px;
              padding-bottom: 8px;
              border-bottom: 2px solid #3b82f6;
            }
            .logo-section {
              display: flex;
              align-items: center;
              gap: 12px;
            }
            .logo { 
              background: linear-gradient(135deg, #3b82f6, #1d4ed8);
              color: white; 
              border-radius: 50%; 
              width: 45px; 
              height: 45px; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              font-size: 18px; 
              font-weight: bold;
              box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
            }
            .company-name { 
              font-size: 22px; 
              font-weight: bold;
              color: #1f2937;
              text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
            }
            .company-subtitle { 
              font-size: 11px; 
              color: #6b7280;
              font-weight: 500;
            }
            .date-section { 
              text-align: right;
              font-size: 10px; 
              color: #6b7280;
            }
            
            /* Title */
            .main-title {
              background: linear-gradient(135deg, #3b82f6, #1d4ed8);
              color: white;
              text-align: center;
              padding: 8px;
              font-size: 16px;
              font-weight: bold;
              margin: 10px 0;
              border-radius: 6px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            
            /* Client Info - HIGHLIGHTED */
            .client-section {
              background: linear-gradient(135deg, #fef3c7, #fbbf24);
              border: 2px solid #f59e0b;
              border-radius: 8px;
              padding: 10px;
              margin: 10px 0;
              box-shadow: 0 2px 4px rgba(245, 158, 11, 0.2);
            }
            .client-title {
              font-size: 16px;
              font-weight: bold;
              color: #92400e;
              margin-bottom: 8px;
              text-align: center;
              text-transform: uppercase;
            }
            .client-name {
              font-size: 15px;
              font-weight: bold;
              color: #92400e;
              text-align: center;
              margin: 3px 0;
            }
            .client-project {
              font-size: 14px;
              color: #b45309;
              text-align: center;
              font-weight: 500;
            }
            
            /* Project specs */
            .specs-section {
              background: #f1f5f9;
              border-radius: 6px;
              padding: 8px;
              margin: 8px 0;
              border-left: 3px solid #3b82f6;
            }
            .specs-title {
              font-size: 13px;
              font-weight: bold;
              color: #3b82f6;
              margin-bottom: 8px;
            }
            .specs-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 8px;
              font-size: 11px;
            }
            .spec-item {
              background: white;
              padding: 6px;
              border-radius: 4px;
              border: 1px solid #e2e8f0;
            }
            
            /* Materials Table */
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 8px 0;
              font-size: 10px;
              box-shadow: 0 1px 2px rgba(0,0,0,0.1);
            }
            th, td { 
              border: 1px solid #374151; 
              padding: 4px 2px; 
              text-align: center; 
            }
            th { 
              background: linear-gradient(135deg, #3b82f6, #1d4ed8);
              color: white; 
              font-weight: bold;
              font-size: 10px;
            }
            .material-name {
              font-weight: bold;
              text-align: left;
            }
            .quantity-cell {
              font-weight: bold;
              font-size: 12px;
              background: #f0f9ff;
              color: #1e40af;
            }
            
            /* PRICE SECTION - SUPER HIGHLIGHTED */
            .price-section { 
              background: linear-gradient(135deg, #dcfce7, #16a34a);
              border: 3px solid #16a34a; 
              border-radius: 8px;
              padding: 12px; 
              margin: 10px 0;
              text-align: center;
              box-shadow: 0 3px 6px rgba(22, 163, 74, 0.3);
              position: relative;
            }
            .price-section::before {
              content: '💰';
              position: absolute;
              top: -15px;
              left: 50%;
              transform: translateX(-50%);
              background: #16a34a;
              padding: 8px 12px;
              border-radius: 20px;
              font-size: 20px;
            }
            ${hasDiscount ? `
            .original-price {
              font-size: 16px;
              color: #7f1d1d;
              text-decoration: line-through;
              margin-bottom: 5px;
            }
            .discount-info {
              font-size: 12px;
              color: #dc2626;
              font-weight: bold;
              margin-bottom: 8px;
            }
            ` : ''}
            .final-price {
              font-size: 26px;
              font-weight: 900;
              color: #14532d;
              margin: 5px 0;
              text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
              letter-spacing: 1px;
            }
            .price-label {
              font-size: 14px;
              color: #16a34a;
              font-weight: bold;
              text-transform: uppercase;
            }
            .price-detail {
              font-size: 12px;
              color: #15803d;
              margin-top: 8px;
              font-weight: 500;
            }
            .area-info {
              background: rgba(255,255,255,0.7);
              border-radius: 6px;
              padding: 8px;
              margin-top: 10px;
              font-size: 13px;
              color: #14532d;
              font-weight: bold;
            }
            
            /* Footer */
            .footer {
              margin-top: 10px;
              padding: 8px;
              background: #f8fafc;
              border-radius: 6px;
              border-top: 2px solid #3b82f6;
              text-align: center;
            }
            .footer-text {
              font-size: 10px;
              color: #64748b;
              margin: 3px 0;
            }
            .footer-note {
              font-size: 11px;
              color: #1f2937;
              margin: 4px 0;
              font-weight: 700;
              background: #fef3c7;
              padding: 4px 8px;
              border-radius: 4px;
              border-left: 3px solid #f59e0b;
            }
            .phone-number {
              font-size: 12px;
              color: #1d4ed8;
              font-weight: bold;
              margin: 6px 0;
              background: #dbeafe;
              padding: 4px 8px;
              border-radius: 4px;
              display: inline-block;
            }
            .company-footer {
              font-size: 12px;
              color: #3b82f6;
              font-weight: bold;
              margin-top: 8px;
            }
          </style>
        </head>
        <body>
          
          <!-- Company Header -->
          <div class="company-header">
            <div class="logo-section">
              <div class="logo">D</div>
              <div>
                <div class="company-name">DUMARI</div>
                <div class="company-subtitle">Materiales de Construcción</div>
              </div>
            </div>
            <div class="date-section">
              <div>Fecha: ${currentDate}</div>
              <div>Cotización #: COT-${Date.now().toString().slice(-6)}</div>
            </div>
          </div>
          
          <!-- Title -->
          <div class="main-title">Cotización de Losa</div>
          
          <!-- CLIENT INFO - HIGHLIGHTED -->
          <div class="client-section">
            <div class="client-title">📋 Datos del Cliente</div>
            <div class="client-name">${clientData.name}</div>
            <div class="client-project">${clientData.project}</div>
          </div>
          
          <!-- Project Specs -->
          <div class="specs-section">
            <div class="specs-title">📐 Especificaciones del Proyecto</div>
            <div class="specs-grid">
              <div class="spec-item">
                <strong>Lado Largo:</strong><br>${measurements.longSide} ${measurements.longSideUnit === 'meters' ? 'm' : 'cm'}
              </div>
              <div class="spec-item">
                <strong>Lado Corto:</strong><br>${measurements.shortSide} ${measurements.shortSideUnit === 'meters' ? 'm' : 'cm'}
              </div>
              <div class="spec-item">
                <strong>Área Total:</strong><br>${area} m²
              </div>
              ${hasDiscount ? `<div class="spec-item">
                <strong>Descuento:</strong><br>${results.discountPercentage}%
              </div>` : ''}
            </div>
          </div>
          
          <!-- Materials Table -->
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th>Cantidad</th>
                <th>Unidad</th>
                <th>Especificación</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="material-name">Semiviguetas</td>
                <td class="quantity-cell">${results.semiviguetas.quantity}</td>
                <td>piezas</td>
                <td>Long: ${results.semiviguetas.length}m c/u</td>
              </tr>
              <tr>
                <td class="material-name">Bovedillas</td>
                <td class="quantity-cell">${results.bovedillas.quantity}</td>
                <td>piezas</td>
                <td>15x25x77 cm</td>
              </tr>
              <tr>
                <td class="material-name">Malla</td>
                <td class="quantity-cell">${results.malla.area}</td>
                <td>m²</td>
                <td>6x6-10-10 + 10%</td>
              </tr>
            </tbody>
          </table>
          
          <!-- PRICE SECTION - SUPER HIGHLIGHTED -->
          <div class="price-section">
            ${hasDiscount ? `
            <div class="original-price">$${results.subtotalPrice.toLocaleString()}</div>
            <div class="discount-info">Descuento ${results.discountPercentage}%: -$${results.discountAmount.toLocaleString()}</div>
            ` : ''}
            <div class="final-price">$${totalPrice.toLocaleString()}</div>
            <div class="price-label">${hasDiscount ? 'Precio Final' : 'Precio Total'}</div>
            <div class="price-detail">Precio promedio: $${pricePerM2.toLocaleString()} por m²</div>
            <div class="area-info">Área: ${area} m²</div>
          </div>
          
          <!-- Footer -->
          <div class="footer">
            <div class="footer-text">Esta cotización tiene vigencia de 30 días.</div>
            <div class="footer-note">• Material a pie de carro.</div>
            <div class="footer-note">• Precios sujetos a cambios sin previo aviso.</div>
            <div class="footer-text">Para dudas o aclaraciones, contacte con Dumari.</div>
            <div class="phone-number">📱 Tel: 735 107 7055</div>
            <div class="company-footer">DUMARI - Materiales de Construcción</div>
          </div>
          
          <script>
            setTimeout(function() {
              if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
                alert('📱 COTIZACIÓN LISTA\\n\\n👤 CLIENTE: ${clientData.name}\\n💰 TOTAL: $${totalPrice.toLocaleString()}\\n\\n📸 CAPTURA DE PANTALLA:\\n• Android: Vol- + Encendido\\n• iPhone: Vol+ + Lateral\\n\\n✅ Página permanecerá abierta');
              }
            }, 1000);
          </script>
        </body>
      </html>
    `);
    
    mobileWindow.document.close();
    mobileWindow.focus();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">
              Dumari
            </h1>
          </div>
          <p className="text-xl text-gray-600 font-medium">
            Calculadora de Losas
          </p>
          <p className="text-gray-500 mt-2">
            Calcula semiviguetas, bovedillas y malla para tu proyecto
          </p>
        </div>

        {/* Calculator Form */}
        <Card className="mb-8 shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calculator className="h-6 w-6" />
              Medidas de la Losa
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Long Side */}
              <div className="space-y-2">
                <Label htmlFor="longSide" className="text-gray-700 font-medium">
                  Lado Largo
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="longSide"
                    type="number"
                    step="0.01"
                    placeholder="Ej: 6.5"
                    value={measurements.longSide}
                    onChange={(e) => handleInputChange('longSide', e.target.value)}
                    className="flex-1"
                  />
                  <Select 
                    value={measurements.longSideUnit} 
                    onValueChange={(value) => handleInputChange('longSideUnit', value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meters">Metros</SelectItem>
                      <SelectItem value="centimeters">Centímetros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Short Side */}
              <div className="space-y-2">
                <Label htmlFor="shortSide" className="text-gray-700 font-medium">
                  Lado Corto
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="shortSide"
                    type="number"
                    step="0.01"
                    placeholder="Ej: 4.2"
                    value={measurements.shortSide}
                    onChange={(e) => handleInputChange('shortSide', e.target.value)}
                    className="flex-1"
                  />
                  <Select 
                    value={measurements.shortSideUnit} 
                    onValueChange={(value) => handleInputChange('shortSideUnit', value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meters">Metros</SelectItem>
                      <SelectItem value="centimeters">Centímetros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Discount */}
              <div className="space-y-2">
                <Label htmlFor="discount" className="text-gray-700 font-medium">
                  Descuento (Opcional)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="discount"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    placeholder="Ej: 5"
                    value={discount}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                    className="flex-1"
                  />
                  <div className="flex items-center px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-600 font-medium">
                    %
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Máximo 10% de descuento permitido
                </p>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button 
                onClick={handleCalculate}
                disabled={isCalculating || !measurements.longSide || !measurements.shortSide}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-medium"
              >
                {isCalculating ? 'Calculando...' : 'Calcular Materiales'}
              </Button>
              <Button 
                onClick={resetCalculator}
                variant="outline"
                className="px-8 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Limpiar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {results && (
          <div className="space-y-6">
            {/* Area Summary */}
            <Card className="shadow-lg border-0 bg-gradient-to-r from-gray-50 to-blue-50">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800 mb-2">{results.area} m²</p>
                  <p className="text-gray-600">Área Total de la Losa</p>
                </div>
              </CardContent>
            </Card>

            {/* Materials Table */}
            <Card className="shadow-lg border-0 bg-white">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                <CardTitle className="text-xl text-center">
                  Desglose de Materiales
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 border-b">Material</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 border-b">Cantidad</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 border-b">Unidad</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 border-b">Especificación</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr className="hover:bg-blue-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-blue-600" />
                            Semiviguetas
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-lg font-bold text-gray-800">
                          {results.semiviguetas.quantity}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">piezas</td>
                        <td className="px-6 py-4 text-center text-gray-600">
                          Longitud: {results.semiviguetas.length}m c/u
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <Grid3X3 className="h-5 w-5 text-gray-600" />
                            Bovedillas
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-lg font-bold text-gray-800">
                          {results.bovedillas.quantity}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">piezas</td>
                        <td className="px-6 py-4 text-center text-gray-600">
                          15x25x77 cm
                        </td>
                      </tr>
                      <tr className="hover:bg-blue-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <Grid3X3 className="h-5 w-5 text-blue-500" />
                            Malla
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-lg font-bold text-gray-800">
                          {results.malla.area}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">m²</td>
                        <td className="px-6 py-4 text-center text-gray-600">
                          6x6-10-10 + 10% traslape
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Total Price */}
            <Card className="shadow-lg border-0 bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-l-green-500">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Left side - Price per m² */}
                  <div className="text-center md:text-left">
                    <p className="text-lg font-semibold text-gray-600 mb-1">
                      ${results.pricePerM2.toLocaleString()} /m²
                    </p>
                    <p className="text-sm text-gray-500">Precio Promedio</p>
                  </div>
                  
                  {/* Right side - Total Price */}
                  <div className="text-center md:text-right">
                    {results.discountPercentage > 0 && (
                      <div className="text-gray-600 mb-2">
                        <p className="text-xl line-through">
                          ${results.subtotalPrice.toLocaleString()}
                        </p>
                        <p className="text-sm text-red-600 font-medium">
                          Descuento {results.discountPercentage}%: -${results.discountAmount.toLocaleString()}
                        </p>
                      </div>
                    )}
                    <p className="text-4xl font-bold text-green-700 mb-2">
                      ${results.totalPrice.toLocaleString()}
                    </p>
                    <p className="text-lg text-gray-700 font-medium">
                      {results.discountPercentage > 0 ? 'Precio Final' : 'Precio Total'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generate Quotation Button */}
            <Card className="shadow-lg border-0 bg-white">
              <CardContent className="p-6 text-center">
                <Dialog open={showQuotationDialog} onOpenChange={setShowQuotationDialog}>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-medium"
                    >
                      <FileText className="h-5 w-5 mr-2" />
                      Ver Cotización
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-bold text-gray-800">
                        Datos para la Cotización
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="clientName" className="text-gray-700 font-medium">
                          Nombre del Cliente *
                        </Label>
                        <Input
                          id="clientName"
                          placeholder="Ej: Juan Pérez"
                          value={clientData.name}
                          onChange={(e) => handleClientDataChange('name', e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="projectName" className="text-gray-700 font-medium">
                          Nombre de la Obra *
                        </Label>
                        <Input
                          id="projectName"
                          placeholder="Ej: Casa Residencial Los Pinos"
                          value={clientData.project}
                          onChange={(e) => handleClientDataChange('project', e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Fecha:</span> {new Date().toLocaleDateString('es-MX', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setShowQuotationDialog(false)}
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handlePreviewQuotation}
                        disabled={!clientData.name.trim() || !clientData.project.trim()}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Previsualizar
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Preview Dialog */}
                <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
                  <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-bold text-gray-800">
                        Cotización - {clientData.name}
                      </DialogTitle>
                    </DialogHeader>
                    
                    {/* PDF Preview */}
                    <div className="bg-white border rounded-lg p-8 shadow-lg" style={{ fontFamily: 'Arial, sans-serif' }} data-print="quotation">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-8">
                        <div className="flex items-center gap-4">
                          <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold">
                            D
                          </div>
                          <div>
                            <h1 className="text-3xl font-bold text-gray-800">DUMARI</h1>
                            <p className="text-gray-600">Materiales de Construcción</p>
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>Fecha: {new Date().toLocaleDateString('es-MX', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}</p>
                          <p>Cotización #: COT-{Date.now().toString().slice(-6)}</p>
                        </div>
                      </div>

                      {/* Title */}
                      <div className="mb-8">
                        <h2 className="text-2xl font-bold text-blue-600 mb-4">COTIZACIÓN DE LOSA</h2>
                      </div>

                      {/* Client Info */}
                      <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">DATOS DEL CLIENTE:</h3>
                        <p className="text-gray-700">Cliente: {clientData.name}</p>
                        <p className="text-gray-700">Obra: {clientData.project}</p>
                      </div>

                      {/* Project Specs */}
                      <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">ESPECIFICACIONES DEL PROYECTO:</h3>
                        <div className="grid grid-cols-2 gap-4 text-gray-700">
                          <p>Lado Largo: {measurements.longSide} {measurements.longSideUnit === 'meters' ? 'metros' : 'centímetros'}</p>
                          <p>Lado Corto: {measurements.shortSide} {measurements.shortSideUnit === 'meters' ? 'metros' : 'centímetros'}</p>
                          <p>Área Total: {results.area} m²</p>
                          {results.discountPercentage > 0 && (
                            <p>Descuento Aplicado: {results.discountPercentage}%</p>
                          )}
                        </div>
                      </div>

                      {/* Materials Table */}
                      <div className="mb-8">
                        <table className="w-full border border-gray-300">
                          <thead className="bg-blue-600 text-white">
                            <tr>
                              <th className="border border-gray-300 px-4 py-2 text-left">Material</th>
                              <th className="border border-gray-300 px-4 py-2 text-center">Cantidad</th>
                              <th className="border border-gray-300 px-4 py-2 text-center">Unidad</th>
                              <th className="border border-gray-300 px-4 py-2 text-center">Especificación</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="hover:bg-gray-50">
                              <td className="border border-gray-300 px-4 py-2 font-medium">Semiviguetas</td>
                              <td className="border border-gray-300 px-4 py-2 text-center font-bold">{results.semiviguetas.quantity}</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">piezas</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">Longitud: {results.semiviguetas.length}m c/u</td>
                            </tr>
                            <tr className="hover:bg-gray-50">
                              <td className="border border-gray-300 px-4 py-2 font-medium">Bovedillas</td>
                              <td className="border border-gray-300 px-4 py-2 text-center font-bold">{results.bovedillas.quantity}</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">piezas</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">15x25x77 cm</td>
                            </tr>
                            <tr className="hover:bg-gray-50">
                              <td className="border border-gray-300 px-4 py-2 font-medium">Malla</td>
                              <td className="border border-gray-300 px-4 py-2 text-center font-bold">{results.malla.area}</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">m²</td>
                              <td className="border border-gray-300 px-4 py-2 text-center">6x6-10-10 + 10% traslape</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Price Summary */}
                      <div className="bg-gray-50 border-2 border-blue-600 rounded-lg p-6">
                        <div className="flex justify-between items-end">
                          <div>
                            {results.discountPercentage > 0 && (
                              <div className="mb-2">
                                <p className="text-gray-600 line-through">Subtotal: ${results.subtotalPrice.toLocaleString()}</p>
                                <p className="text-red-600 font-medium">Descuento {results.discountPercentage}%: -${results.discountAmount.toLocaleString()}</p>
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-800">TOTAL: ${results.totalPrice.toLocaleString()}</p>
                            <p className="text-sm text-gray-600">Precio promedio: ${results.pricePerM2.toLocaleString()} por m²</p>
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="mt-8 pt-6 border-t border-gray-200">
                        <p className="text-sm text-gray-500 mb-2">Esta cotización tiene vigencia de 30 días.</p>
                        <p className="text-sm text-gray-800 font-bold mb-2 bg-yellow-100 px-2 py-1 rounded">• Material a pie de carro.</p>
                        <p className="text-sm text-gray-800 font-bold mb-4 bg-yellow-100 px-2 py-1 rounded">• Precios sujetos a cambios sin previo aviso.</p>
                        <p className="text-sm text-gray-500 mb-2">Para dudas o aclaraciones, contacte con Dumari.</p>
                        <p className="text-sm text-blue-700 font-bold mb-4">📱 Tel: 735 107 7055</p>
                        <p className="text-blue-600 font-bold">DUMARI - Materiales de Construcción</p>
                      </div>
                    </div>

                    {/* Preview Actions */}
                    <div className="grid grid-cols-2 gap-2 pt-4 border-t">
                      <Button
                        onClick={handleBackToForm}
                        variant="outline"
                        className="col-span-1"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button
                        onClick={() => setShowPreviewDialog(false)}
                        variant="outline"
                        className="col-span-1"
                      >
                        Cerrar
                      </Button>
                      <Button
                        onClick={handleMobileQuotation}
                        className="col-span-1 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        PDF Optimizado
                      </Button>
                      <Button
                        onClick={handleMobileQuotation}
                        className="col-span-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        📱 Móvil
                      </Button>
                    </div>
                    
                    {/* PDF Instructions */}
                    <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-800 mb-3">📄 Opciones para Guardar PDF:</h4>
                      <div className="text-sm space-y-3">
                        <div className="flex items-start gap-2">
                          <span className="text-blue-600 font-bold">📄</span>
                          <div>
                            <p className="text-blue-700 font-medium">"PDF Optimizado":</p>
                            <p className="text-blue-600 text-xs mt-1">
                              Abre ventana con formato perfecto para PDF.<br/>
                              <strong>Escritorio:</strong> Ctrl+P → Guardar como PDF
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-green-600 font-bold">📱</span>
                          <div>
                            <p className="text-green-700 font-medium">"Móvil":</p>
                            <p className="text-green-600 text-xs mt-1">
                              Formato optimizado para captura de pantalla.<br/>
                              <strong>Android:</strong> Vol- + Encendido | <strong>iPhone:</strong> Vol+ + Lateral
                            </p>
                          </div>
                        </div>
                        <div className="bg-gradient-to-r from-blue-100 to-green-100 p-3 rounded-lg">
                          <p className="text-gray-800 font-medium text-xs text-center">
                            🎯 <strong>Ambos botones abren la misma página optimizada</strong><br/>
                            💡 Elige según tu dispositivo: "PDF Optimizado" para PC/Laptop, "📱 Móvil" para celular
                          </p>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalculatorPage;