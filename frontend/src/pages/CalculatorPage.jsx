import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Calculator, Building2, Package, Grid3X3 } from 'lucide-react';
import { calculateSlabMaterials } from '../utils/mockCalculations';

const CalculatorPage = () => {
  const [measurements, setMeasurements] = useState({
    longSide: '',
    longSideUnit: 'meters',
    shortSide: '',
    shortSideUnit: 'meters'
  });
  
  const [results, setResults] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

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
      const calculationResults = await calculateSlabMaterials(longSideMeters, shortSideMeters);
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
    setResults(null);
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
            {/* Area and Summary */}
            <Card className="shadow-lg border-0 bg-gradient-to-r from-gray-50 to-blue-50">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{results.area} m²</p>
                    <p className="text-gray-600">Área Total</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-blue-600">${results.totalPrice.toLocaleString()}</p>
                    <p className="text-gray-600">Precio Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-700">${results.pricePerM2.toLocaleString()} /m²</p>
                    <p className="text-gray-600">Precio Promedio</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Materials Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Semiviguetas */}
              <Card className="shadow-lg border-0 bg-white hover:shadow-xl transition-shadow">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Semiviguetas
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-800 mb-2">{results.semiviguetas.quantity}</p>
                    <p className="text-gray-600 mb-3">piezas</p>
                    <p className="text-sm text-gray-500">
                      Longitud: {results.semiviguetas.length}m c/u
                    </p>
                    <p className="text-lg font-semibold text-blue-600 mt-3">
                      ${results.semiviguetas.price.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Bovedillas */}
              <Card className="shadow-lg border-0 bg-white hover:shadow-xl transition-shadow">
                <CardHeader className="bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Grid3X3 className="h-5 w-5" />
                    Bovedillas
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-800 mb-2">{results.bovedillas.quantity}</p>
                    <p className="text-gray-600 mb-3">piezas</p>
                    <p className="text-sm text-gray-500">
                      15x25x77 cm
                    </p>
                    <p className="text-lg font-semibold text-blue-600 mt-3">
                      ${results.bovedillas.price.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Malla */}
              <Card className="shadow-lg border-0 bg-white hover:shadow-xl transition-shadow">
                <CardHeader className="bg-gradient-to-r from-blue-400 to-blue-500 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Grid3X3 className="h-5 w-5" />
                    Malla
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-800 mb-2">{results.malla.area}</p>
                    <p className="text-gray-600 mb-3">m²</p>
                    <p className="text-sm text-gray-500">
                      6x6-10-10 + 10% traslape
                    </p>
                    <p className="text-lg font-semibold text-blue-600 mt-3">
                      ${results.malla.price.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalculatorPage;