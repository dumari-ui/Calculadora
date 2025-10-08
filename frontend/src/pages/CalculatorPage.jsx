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
    // Create a mobile-optimized view for easy screenshot
    const mobileWindow = window.open('', '_blank');
    const quotationContent = document.querySelector('[data-print="quotation"]').innerHTML;
    
    mobileWindow.document.write(`
      <html>
        <head>
          <title>Cotización Dumari - ${clientData.name}</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * { box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              margin: 0;
              padding: 15px; 
              background: white;
              color: black;
              line-height: 1.4;
            }
            .mobile-header {
              background: #3b82f6;
              color: white;
              padding: 10px;
              text-align: center;
              margin: -15px -15px 20px -15px;
              font-size: 14px;
              font-weight: bold;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 15px 0;
              font-size: 12px;
            }
            th, td { 
              border: 1px solid #333; 
              padding: 8px 4px; 
              text-align: left; 
            }
            th { 
              background-color: #3b82f6; 
              color: white; 
              font-weight: bold;
              font-size: 11px;
            }
            .header { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 20px; 
              align-items: center;
              flex-wrap: wrap;
            }
            .logo { 
              background-color: #3b82f6; 
              color: white; 
              border-radius: 50%; 
              width: 50px; 
              height: 50px; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              font-size: 20px; 
              font-weight: bold; 
            }
            .company-info h1 { 
              font-size: 24px; 
              margin: 0; 
              color: #1f2937;
            }
            .company-info p { 
              font-size: 12px; 
              margin: 0; 
              color: #6b7280;
            }
            .date-info { 
              font-size: 10px; 
              color: #6b7280;
              text-align: right;
            }
            .price-box { 
              border: 2px solid #3b82f6; 
              background-color: #f8fafc; 
              padding: 15px; 
              border-radius: 8px; 
              margin-top: 15px; 
              text-align: center;
            }
            .total-price {
              font-size: 20px;
              font-weight: bold;
              color: #1f2937;
              margin: 5px 0;
            }
            .section-title {
              font-size: 14px;
              font-weight: bold;
              color: #3b82f6;
              margin: 15px 0 8px 0;
            }
            .client-info, .project-info {
              background: #f9fafb;
              padding: 10px;
              border-radius: 5px;
              margin: 10px 0;
              font-size: 12px;
            }
            .footer {
              margin-top: 20px;
              padding-top: 15px;
              border-top: 1px solid #e5e7eb;
              font-size: 10px;
              color: #6b7280;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="mobile-header">
            📱 Toma captura de pantalla de esta cotización 📸
          </div>
          ${quotationContent}
          <div class="footer">
            <p>💡 Para guardar: Toma captura de pantalla completa</p>
            <p>📱 Android: Vol- + Encendido | iPhone: Vol+ + Botón lateral</p>
          </div>
          <script>
            // Ajustar para móvil
            setTimeout(function() {
              // Mostrar alerta con instrucciones para móvil
              if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
                alert('📱 COTIZACIÓN LISTA PARA GUARDAR\\n\\n📸 CAPTURA DE PANTALLA:\\n• Android: Vol- + Botón Encendido\\n• iPhone: Vol+ + Botón Lateral\\n\\n💾 O usa el menú de compartir del navegador para guardar como PDF\\n\\n✅ Esta página permanecerá abierta');
              }
            }, 800);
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
                        <p className="text-sm text-gray-500 mb-4">Para dudas o aclaraciones, contacte con Dumari.</p>
                        <p className="text-blue-600 font-bold">DUMARI - Materiales de Construcción</p>
                      </div>
                    </div>

                    {/* Preview Actions */}
                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        onClick={handleBackToForm}
                        variant="outline"
                        className="flex-1"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button
                        onClick={() => setShowPreviewDialog(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cerrar
                      </Button>
                      <Button
                        onClick={handleMobileQuotation}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      >
                        📱 Guardar en Móvil
                      </Button>
                    </div>
                    
                    {/* Mobile Instructions */}
                    <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                      <h4 className="font-semibold text-green-800 mb-2">📱 Para Móvil/Celular:</h4>
                      <div className="text-sm space-y-3">
                        <div className="flex items-start gap-2">
                          <span className="text-green-600 font-bold text-lg">📸</span>
                          <div>
                            <p className="text-green-700 font-medium">Captura de Pantalla:</p>
                            <p className="text-green-600 text-xs mt-1">
                              • <strong>Android:</strong> Vol- + Botón Encendido<br/>
                              • <strong>iPhone:</strong> Vol+ + Botón Lateral
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-blue-600 font-bold text-lg">💾</span>
                          <div>
                            <p className="text-blue-700 font-medium">O desde el navegador:</p>
                            <p className="text-blue-600 text-xs mt-1">
                              Menú (⋮) → Compartir → Guardar como PDF
                            </p>
                          </div>
                        </div>
                        <div className="bg-green-100 p-2 rounded text-center">
                          <p className="text-green-800 font-medium text-xs">
                            👆 Usa "📱 Guardar en Móvil" - abre página optimizada para captura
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