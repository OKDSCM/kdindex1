export enum Sector {
  MEDIA = 'Media & Brands',
  INFRA = 'Infrastructure & Telecom',
  SECURITY = 'Security & Defense',
  LOGISTICS = 'Logistics & Transport',
  INDUSTRY = 'Industry & Materials',
  TECH = 'Technology & IT',
  REAL_ESTATE = 'Real Estate',
  AGRICULTURE = 'Agriculture & Food',
  ENERGY = 'Energy & Utilities',
  MINING = 'Mining',
  FINANCE = 'Finance',
  RETAIL = 'Retail & Consumer',
  OUTDOOR = 'Outdoor & Exploration',
  HOME = 'Home & Lifestyle',
  COMMODITY = 'Commodities',
  CRYPTO = 'Crypto Assets',
  FOREX = 'Foreign Exchange'
}

export type AssetType = 'STOCK' | 'CRYPTO' | 'FOREX' | 'COMMODITY';
export type TimeRange = '1H' | '1D' | '1W' | '1M' | '1Y';

export enum Volatility {
  LOW = 0.002,
  MEDIUM = 0.008,
  HIGH = 0.025,
  EXTREME = 0.05
}

export interface PricePoint {
  time: string;
  value: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  // Extra metrics for specific chart types
  extra?: {
    latency?: number; // ms (Infra)
    coverage?: number; // % (Infra)
    threatLevel?: number; // 1-5 (Security)
    attacks?: number; // count (Security)
    usage?: number; // % (Outdoor)
    uptime?: number; // % (Home)
    [key: string]: number | undefined;
  }
}

export interface Company {
  id: string;
  name: string;
  ticker: string;
  sector: Sector;
  assetType: AssetType;
  description: string;
  volatility: Volatility;
  basePrice: number;
  currentPrice: number;
  sharesOutstanding: number;
  ownership: 'State' | 'Private' | 'Mixed' | 'N/A';
  history: PricePoint[];
  logoColor: string;
  change24h: number;
  dividendYield: number;
  peRatio: number;
}

export interface Brand {
  id: string;
  name: string;
  category: string;
  description: string;
  parent?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  manufacturer: string;
  price: number; // Est. wholesale price
}

export interface PortfolioItem {
  companyId: string;
  amount: number;
  averageBuyPrice: number;
}

export interface Transaction {
  id: string;
  companyId: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  total: number;
  timestamp: number;
}

export interface UserProfile {
  username: string;
  balanceKD: number;
  portfolio: PortfolioItem[];
  transactions: Transaction[];
}

export interface MarketContextType {
  companies: Company[];
  indexValue: number;
  indexHistory: { time: string; value: number }[];
  user: UserProfile;
  login: (u: string, p: string) => boolean;
  logout: () => void;
  buyStock: (companyId: string, amount: number) => void;
  sellStock: (companyId: string, amount: number) => void;
  kdToEuro: number;
  toggleCurrency: () => void;
  showEuro: boolean;
}