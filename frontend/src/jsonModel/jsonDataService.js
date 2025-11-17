/**
 * JSON Model Data Service
 * Loads static JSON data (no API required)
 */

// Sample data (in production, load from public/data.json)
const SAMPLE_DATA = [
  {
    id: 1,
    date: "2024-01-02",
    trade_code: "ABC",
    high: 105.5,
    low: 99.0,
    open: 100.0,
    close: 104.75,
    volume: 2150000,
  },
  {
    id: 2,
    date: "2024-01-03",
    trade_code: "ABC",
    high: 107.0,
    low: 103.0,
    open: 105.0,
    close: 106.5,
    volume: 2350000,
  },
  {
    id: 3,
    date: "2024-01-04",
    trade_code: "ABC",
    high: 108.5,
    low: 105.0,
    open: 107.0,
    close: 107.75,
    volume: 2200000,
  },
  {
    id: 4,
    date: "2024-01-02",
    trade_code: "XYZ",
    high: 52.5,
    low: 48.0,
    open: 50.0,
    close: 51.75,
    volume: 1150000,
  },
  {
    id: 5,
    date: "2024-01-03",
    trade_code: "XYZ",
    high: 54.0,
    low: 50.0,
    open: 52.0,
    close: 53.5,
    volume: 1350000,
  },
  {
    id: 6,
    date: "2024-01-04",
    trade_code: "XYZ",
    high: 55.5,
    low: 51.0,
    open: 53.5,
    close: 54.75,
    volume: 1200000,
  },
  {
    id: 7,
    date: "2024-01-02",
    trade_code: "DEF",
    high: 205.0,
    low: 195.0,
    open: 200.0,
    close: 203.5,
    volume: 850000,
  },
  {
    id: 8,
    date: "2024-01-03",
    trade_code: "DEF",
    high: 207.5,
    low: 201.0,
    open: 205.0,
    close: 206.75,
    volume: 950000,
  },
];

/**
 * Load static JSON data
 */
export const loadJSONData = async () => {
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      resolve(SAMPLE_DATA);
    }, 500);
  });
};

/**
 * Get data from public JSON file
 */
export const loadFromPublicJSON = async (filename = "data.json") => {
  try {
    const response = await fetch(`/data/${filename}`);
    return await response.json();
  } catch (error) {
    console.error("Error loading JSON:", error);
    return SAMPLE_DATA; // Fallback to sample data
  }
};

export default { loadJSONData, loadFromPublicJSON };
