export interface ChartData {
  name: string;
  value: number;
}

export interface Quote {
  id: number;
  day: number;
  text: string;
}

export interface QuoteTab {
  id: string;
  label: string;
  range: [number, number]; // [1, 10]
}