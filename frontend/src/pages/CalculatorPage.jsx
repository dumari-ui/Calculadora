import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Calculator, Building2, Package, Grid3X3, FileText, Download, ArrowLeft, Eye } from 'lucide-react';
import { calculateSlabMaterials } from '../utils/mockCalculations';
import { generateQuotationPDF } from '../utils/pdfGenerator';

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
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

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

  const handleGenerateQuotation = async () => {
    setIsGeneratingPDF(true);
    
    try {
      await generateQuotationPDF({
        clientData,
        measurements,
        results,
        date: new Date()
      });
      
      setShowPreviewDialog(false);
      setClientData({ name: '', project: '' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar la cotización. Por favor intenta de nuevo.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleBackToForm = () => {
    setShowPreviewDialog(false);
    setShowQuotationDialog(true);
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
                      Generar Cotización PDF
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
                        disabled={isGeneratingPDF}
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleGenerateQuotation}
                        disabled={isGeneratingPDF || !clientData.name.trim() || !clientData.project.trim()}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        {isGeneratingPDF ? (
                          'Generando...'
                        ) : (
                          <>
                            <Download className="h-4 w-4 mr-2" />
                            Generar PDF
                          </>
                        )}
                      </Button>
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