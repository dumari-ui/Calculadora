// Mock calculation functions for slab materials
// This will be replaced with actual backend API calls later

// Semivigueta prices based on length
const SEMIVIGUETA_PRICES = [
  { minLength: 0, maxLength: 3.35, price: 148 },
  { minLength: 3.36, maxLength: 3.91, price: 158 },
  { minLength: 3.92, maxLength: 4.63, price: 167 },
  { minLength: 4.64, maxLength: 5.33, price: 176 },
  { minLength: 5.34, maxLength: 5.78, price: 194 },
  { minLength: 5.79, maxLength: 6.50, price: 204 },
  { minLength: 6.51, maxLength: Infinity, price: 220 }
];

const BOVEDILLA_PRICE = 24; // per piece
const MALLA_PRICE = 45; // per m²

function getSemiviguetaPrice(length) {
  const priceRange = SEMIVIGUETA_PRICES.find(
    range => length >= range.minLength && length <= range.maxLength
  );
  return priceRange ? priceRange.price : SEMIVIGUETA_PRICES[SEMIVIGUETA_PRICES.length - 1].price;
}

export const calculateSlabMaterials = async (longSideMeters, shortSideMeters, discountPercentage = 0) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Calculate area
  const area = parseFloat((longSideMeters * shortSideMeters).toFixed(2));

  // Calculate semiviguetas
  const semiviguetasQuantity = Math.floor(longSideMeters / 0.77);
  const semiviguetasLength = parseFloat((shortSideMeters + 0.20).toFixed(2)); // +20cm for embedding
  
  const semiviguetaUnitPrice = getSemiviguetaPrice(semiviguetasLength);
  const semiviguetaTotalPrice = Math.round(semiviguetasQuantity * semiviguetasLength * semiviguetaUnitPrice);

  // Calculate bovedillas
  const longSideFraction = (longSideMeters / 0.77) % 1;
  const spaces = longSideFraction >= 0.4 ? semiviguetasQuantity + 1 : semiviguetasQuantity;
  const bovedillasQuantity = Math.ceil((shortSideMeters / 0.25) * spaces);
  const bovedillasTotalPrice = bovedillasQuantity * BOVEDILLA_PRICE;

  // Calculate malla (mesh)
  const mallaArea = parseFloat((area * 1.10).toFixed(2)); // +10% for overlap
  const mallaTotalPrice = Math.round(mallaArea * MALLA_PRICE);

  // Calculate totals
  const subtotalPrice = semiviguetaTotalPrice + bovedillasTotalPrice + mallaTotalPrice;
  const discountAmount = Math.round(subtotalPrice * (discountPercentage / 100));
  const totalPrice = subtotalPrice - discountAmount;
  const pricePerM2 = Math.round(totalPrice / area);

  return {
    area,
    subtotalPrice,
    discountPercentage,
    discountAmount,
    totalPrice,
    pricePerM2,
    semiviguetas: {
      quantity: semiviguetasQuantity,
      length: semiviguetasLength,
      price: semiviguetaTotalPrice
    },
    bovedillas: {
      quantity: bovedillasQuantity,
      price: bovedillasTotalPrice
    },
    malla: {
      area: mallaArea,
      price: mallaTotalPrice
    }
  };
};