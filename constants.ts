import { Company, Sector, Volatility, Brand, Product, AssetType, TimeRange } from './types';

// Helper to generate chart data for different timeframes
// It creates a normalized shape (ending at 1.0) that can be scaled to the current price
export const generateSimulatedShape = (range: TimeRange): number[] => {
  let points = 0;
  let volatility = 0;
  let trendBias = 0;

  switch(range) {
    case '1H': return []; // Handled by live data
    case '1D': points = 48; volatility = 0.005; break; // 30 min candles
    case '1W': points = 56; volatility = 0.015; break; // 3 hour candles
    case '1M': points = 30; volatility = 0.03; trendBias = 0.002; break; // Daily
    case '1Y': points = 52; volatility = 0.08; trendBias = 0.005; break; // Weekly
  }

  const data = [1.0]; // End point (current time)
  let current = 1.0;

  for (let i = 0; i < points; i++) {
    // Walk backwards
    const change = (Math.random() - 0.5 + trendBias) * volatility;
    const prev = current / (1 + change);
    data.unshift(prev);
    current = prev;
  }

  return data;
};

const generateInitialHistory = (basePrice: number, vol: number, sector: Sector): any[] => {
  const history = [];
  let price = basePrice;
  const now = Date.now();
  
  // Base metrics for simulation
  let trend = 0;

  for (let i = 80; i >= 0; i--) {
    const time = new Date(now - i * 1000 * 60 * 15).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}); // 15 min intervals
    
    // Volatility spikes based on sector
    let currentVol = vol;
    if (sector === Sector.CRYPTO) currentVol *= 1.5;
    if (sector === Sector.INFRA && Math.random() > 0.95) currentVol *= 3; // "Event spike"
    
    const change = price * (Math.random() - 0.5 + trend) * currentVol;
    // Slowly shift trend
    trend += (Math.random() - 0.5) * 0.001;
    if (trend > 0.005) trend = 0.005;
    if (trend < -0.005) trend = -0.005;

    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * Math.abs(change) * 0.5;
    const low = Math.min(open, close) - Math.random() * Math.abs(change) * 0.5;
    
    // Generate Sector Specific Extra Data
    const extra: any = {};
    
    if (sector === Sector.INFRA) {
        extra.latency = Math.floor(10 + Math.random() * 40); // ms
        extra.coverage = 95 + Math.random() * 5; // %
        if (Math.random() > 0.95) extra.latency += 100; // Lag spike
    }
    
    if (sector === Sector.SECURITY) {
        extra.threatLevel = Math.floor(Math.random() * 5) + 1; // 1-5
        extra.attacks = Math.floor(Math.random() * 1000);
    }
    
    if (sector === Sector.OUTDOOR) {
        extra.usage = Math.floor(Math.random() * 100); // Usage rate %
    }
    
    if (sector === Sector.HOME) {
        extra.uptime = 99.9;
        if (Math.random() > 0.98) extra.uptime -= Math.random() * 5;
    }

    history.push({
      time,
      value: close,
      open,
      close,
      high,
      low,
      volume: Math.floor(Math.random() * 10000),
      extra
    });
    price = close;
  }
  return history;
};

const createAsset = (
  id: string, name: string, ticker: string, sector: Sector, 
  desc: string, price: number, vol: Volatility, 
  shares: number, owner: 'State' | 'Private' | 'Mixed' | 'N/A', 
  color: string, type: AssetType = 'STOCK'
): Company => ({
  id, name, ticker, sector, description: desc, volatility: vol,
  basePrice: price, currentPrice: price, sharesOutstanding: shares,
  ownership: owner, history: [], logoColor: color,
  change24h: 0, dividendYield: type === 'STOCK' ? Math.random() * 5 : 0, peRatio: type === 'STOCK' ? 10 + Math.random() * 40 : 0,
  assetType: type
});

export const INITIAL_COMPANIES: Company[] = [
  // --- KX-10 LEADERS ---
  createAsset('1', 'Simba Oy', 'SIMBA', Sector.MEDIA, 'Conglomerate holding majority owned by Uuno. Dominates media and brands.', 72.50, Volatility.LOW, 5000000, 'Mixed', '#f59e0b'),
  createAsset('2', 'KNV', 'KNV', Sector.INFRA, 'Kirkkonummi Infrastructure & Registers. State-owned backbone.', 120.00, Volatility.LOW, 3000000, 'State', '#3b82f6'),
  createAsset('3', 'KNT (Turvallisuus)', 'KNT', Sector.SECURITY, 'National Security and Defense. Highly stable government contracts.', 95.20, Volatility.LOW, 2000000, 'State', '#1e293b'),
  createAsset('4', 'Kirkkimetalli Oy', 'METAL', Sector.INDUSTRY, 'Private heavy metal industry. Manufactures parts for infra and defense.', 45.80, Volatility.MEDIUM, 4000000, 'Private', '#64748b'),
  createAsset('5', 'KirkNet', 'KNET', Sector.TECH, 'The internet and network infrastructure provider. Private monopoly.', 210.50, Volatility.MEDIUM, 1500000, 'Private', '#06b6d4'),
  createAsset('6', 'Matkahuolto', 'MATKA', Sector.LOGISTICS, 'Public transport and logistics. Partially state-owned.', 28.40, Volatility.LOW, 3500000, 'Mixed', '#f43f5e'),
  createAsset('7', 'Maatalousosuus', 'AGRO', Sector.AGRICULTURE, 'Primary food production cooperative. Vital for national survival.', 15.10, Volatility.LOW, 8000000, 'Mixed', '#22c55e'),
  createAsset('8', 'Kiinteistövälittäjät Oy', 'REALT', Sector.REAL_ESTATE, 'Major housing market player. 50% owned by Joona.', 88.90, Volatility.MEDIUM, 1200000, 'Private', '#8b5cf6'),
  createAsset('9', 'Merlex Rail Service', 'MERLX', Sector.LOGISTICS, 'Underground metro and rail system. High maintenance costs but essential.', 14.20, Volatility.HIGH, 6000000, 'Private', '#d946ef'),
  createAsset('10', 'CobaltCore', 'COBALT', Sector.MINING, 'Strategic mining operations in Kaivoskaupunki.', 55.30, Volatility.HIGH, 2500000, 'Private', '#475569'),

  // --- INFRASTRUCTURE (Telecom & Utilities) - UNDER KNV ---
  createAsset('101', 'UltraTower Corp', 'UTC', Sector.INFRA, '5G Mastot and transmission. KNV Partner.', 42.00, Volatility.LOW, 2000000, 'Private', '#3b82f6'),
  createAsset('102', 'FiberLink Global', 'FLG', Sector.INFRA, 'National Fiber Optic Network. KNV Subcontractor.', 38.50, Volatility.LOW, 2500000, 'Private', '#60a5fa'),
  createAsset('103', 'OmniWave Signals', 'OWS', Sector.INFRA, 'Radio antenna OEM. Critical infra hardware.', 29.00, Volatility.MEDIUM, 1800000, 'Private', '#93c5fd'),
  createAsset('104', 'Velonix Spectrum', 'VSH', Sector.INFRA, 'Frequency license holdings. Passive income.', 112.00, Volatility.LOW, 500000, 'Private', '#2563eb'),
  createAsset('105', 'SkyNR Tech', 'SNR', Sector.INFRA, 'New Radio / Standalone network modules.', 67.00, Volatility.HIGH, 1000000, 'Private', '#1d4ed8'),
  createAsset('106', 'TowerGrid Solutions', 'TGS', Sector.INFRA, 'Maintenance for vertical infrastructure.', 18.00, Volatility.MEDIUM, 3000000, 'Private', '#bfdbfe'),
  
  createAsset('107', 'NorthGrid Energy', 'NGE', Sector.ENERGY, 'Main power distribution grid. KNV oversight.', 85.00, Volatility.LOW, 4000000, 'State', '#f59e0b'),
  createAsset('108', 'HydroFlow Power', 'HFP', Sector.ENERGY, 'Dam and hydro power operations.', 54.00, Volatility.LOW, 3500000, 'State', '#0ea5e9'),
  createAsset('109', 'CleanWind Turbine', 'CWT', Sector.ENERGY, 'Wind farm operator.', 32.00, Volatility.MEDIUM, 2800000, 'Private', '#10b981'),
  createAsset('110', 'ElectroNet Utilities', 'ENU', Sector.ENERGY, 'Last-mile electrical utility.', 26.00, Volatility.LOW, 2000000, 'Mixed', '#fbbf24'),

  // --- SECURITY (Cyber & Physical) - UNDER KNT ---
  createAsset('201', 'ShieldByte Systems', 'SBS', Sector.SECURITY, 'Gov-grade cybersecurity. KNT Main Contractor.', 145.00, Volatility.MEDIUM, 1000000, 'Private', '#ef4444'),
  createAsset('202', 'InfraLock CyberSafe', 'ILC', Sector.SECURITY, 'Industrial control system (ICS) security.', 89.00, Volatility.HIGH, 800000, 'Private', '#dc2626'),
  createAsset('203', 'DeepGate Firewall', 'DGF', Sector.SECURITY, 'Enterprise firewall solutions.', 210.00, Volatility.MEDIUM, 500000, 'Private', '#b91c1c'),
  createAsset('204', 'ZeroPoint Defense', 'ZPD', Sector.SECURITY, 'Zero-day exploit mitigation.', 320.00, Volatility.HIGH, 300000, 'Private', '#991b1b'),
  createAsset('205', 'FortiShield Barriers', 'FSB', Sector.SECURITY, 'Physical barrier construction and checkpoints.', 45.00, Volatility.LOW, 2000000, 'Private', '#57534e'),
  createAsset('206', 'SafeHome Sensors', 'SHS', Sector.SECURITY, 'Civilian alarm systems linked to KNT.', 24.00, Volatility.MEDIUM, 3000000, 'Private', '#78716c'),
  createAsset('207', 'GeoSecure Drones', 'GPD', Sector.SECURITY, 'Autonomous patrol drones.', 180.00, Volatility.HIGH, 600000, 'Private', '#44403c'),

  // --- OUTDOOR & EXPLORATION ---
  createAsset('301', 'MountainForge Tools', 'MFT', Sector.OUTDOOR, 'High-durability mining and climbing tools.', 38.00, Volatility.MEDIUM, 1500000, 'Private', '#a16207'),
  createAsset('302', 'ColdPeak Survival', 'CPS', Sector.OUTDOOR, 'Thermal gear for northern conditions.', 56.00, Volatility.MEDIUM, 1200000, 'Private', '#ca8a04'),
  createAsset('303', 'TerraWalk Boots', 'TWB', Sector.OUTDOOR, 'Standard issue footwear.', 22.00, Volatility.LOW, 4000000, 'Private', '#854d0e'),
  createAsset('304', 'RoverTech Mobility', 'RTM', Sector.OUTDOOR, 'Off-road vehicle manufacturing.', 115.00, Volatility.HIGH, 900000, 'Private', '#b45309'),
  createAsset('305', 'SkyHike DroneMaps', 'SHD', Sector.OUTDOOR, 'Topographic mapping services.', 65.00, Volatility.MEDIUM, 800000, 'Private', '#d97706'),
  createAsset('306', 'PathFinder Nav', 'PFN', Sector.OUTDOOR, 'GPS and analog navigation tools.', 28.00, Volatility.LOW, 1100000, 'Private', '#f59e0b'),

  // --- HOME & LIFESTYLE ---
  createAsset('401', 'LumiRoom Lighting', 'LRL', Sector.HOME, 'Smart home lighting.', 18.50, Volatility.LOW, 3000000, 'Private', '#fcd34d'),
  createAsset('402', 'CleanCo Devices', 'CHD', Sector.HOME, 'Automated cleaning bots.', 42.00, Volatility.MEDIUM, 1500000, 'Private', '#2dd4bf'),
  createAsset('403', 'AirFlow Purifier', 'AFP', Sector.HOME, 'Air filtration systems.', 35.00, Volatility.LOW, 2000000, 'Private', '#14b8a6'),
  createAsset('404', 'MaccProf HomeChip', 'MPH', Sector.HOME, 'IoT chips for home appliances.', 12.00, Volatility.HIGH, 8000000, 'Private', '#0d9488'),
  createAsset('405', 'WaveOS Devices', 'WVD', Sector.HOME, 'Smart screens and hubs.', 78.00, Volatility.MEDIUM, 1000000, 'Private', '#0f766e'),
  createAsset('406', 'Nebula Ent.', 'NET', Sector.HOME, 'Streaming and VR entertainment.', 150.00, Volatility.HIGH, 1200000, 'Private', '#a855f7'),

  // --- FINANCE & TECH ---
  createAsset('501', 'JopeSoft', 'JSFT', Sector.TECH, 'Enterprise software solutions.', 240.00, Volatility.MEDIUM, 800000, 'Private', '#3b82f6'),
  createAsset('502', 'NebulaEngine', 'NEB', Sector.TECH, 'Game engine and simulation tech.', 185.00, Volatility.HIGH, 900000, 'Private', '#8b5cf6'),
  createAsset('503', 'AIDataMatrix', 'ADM', Sector.TECH, 'Machine learning data processing.', 310.00, Volatility.HIGH, 400000, 'Private', '#ec4899'),
  createAsset('504', 'CloudCore Systems', 'CCS', Sector.TECH, 'Distributed cloud hosting.', 95.00, Volatility.LOW, 2500000, 'Private', '#6366f1'),
  createAsset('505', 'Velonix 200', 'V200', Sector.TECH, 'Legacy hardware manufacturer.', 15.00, Volatility.LOW, 5000000, 'Private', '#64748b'),
  createAsset('506', 'PulseKern CPU', 'PKL', Sector.TECH, 'Next-gen processor R&D.', 420.00, Volatility.EXTREME, 200000, 'Private', '#d946ef'),

  // --- COMMODITIES ---
  createAsset('601', 'Gold (Oz)', 'XAU', Sector.COMMODITY, 'Standard Gold Ounce', 1850.00, Volatility.LOW, 0, 'N/A', '#facc15', 'COMMODITY'),
  createAsset('602', 'Silver (Oz)', 'XAG', Sector.COMMODITY, 'Standard Silver Ounce', 24.00, Volatility.MEDIUM, 0, 'N/A', '#94a3b8', 'COMMODITY'),
  createAsset('603', 'Crude Oil (Bbl)', 'WTI', Sector.COMMODITY, 'WTI Crude Oil Barrel', 75.00, Volatility.MEDIUM, 0, 'N/A', '#1c1917', 'COMMODITY'),
  createAsset('604', 'Copper (Lb)', 'CPR', Sector.COMMODITY, 'Industrial Copper', 4.20, Volatility.MEDIUM, 0, 'N/A', '#b45309', 'COMMODITY'),

  // --- FOREX ---
  createAsset('701', 'EUR/USD', 'EURUSD', Sector.FOREX, 'Euro / US Dollar', 1.08, Volatility.LOW, 0, 'N/A', '#3b82f6', 'FOREX'),
  createAsset('702', 'USD/JPY', 'USDJPY', Sector.FOREX, 'US Dollar / Jap Yen', 145.00, Volatility.LOW, 0, 'N/A', '#ef4444', 'FOREX'),
  createAsset('703', 'GBP/USD', 'GBPUSD', Sector.FOREX, 'British Pound / US Dollar', 1.25, Volatility.LOW, 0, 'N/A', '#8b5cf6', 'FOREX'),
  createAsset('704', 'USD/CAD', 'USDCAD', Sector.FOREX, 'US Dollar / Canadian Dollar', 1.35, Volatility.LOW, 0, 'N/A', '#10b981', 'FOREX'),

  // --- CRYPTO ---
  createAsset('801', 'Bitcoin', 'BTC', Sector.CRYPTO, 'Digital Gold', 45000.00, Volatility.HIGH, 0, 'N/A', '#f59e0b', 'CRYPTO'),
  createAsset('802', 'Ethereum', 'ETH', Sector.CRYPTO, 'Smart Contract Platform', 2800.00, Volatility.HIGH, 0, 'N/A', '#6366f1', 'CRYPTO'),
  createAsset('803', 'Solana', 'SOL', Sector.CRYPTO, 'High speed L1', 110.00, Volatility.EXTREME, 0, 'N/A', '#14b8a6', 'CRYPTO'),
  createAsset('804', 'PILLERCoin', 'PLC', Sector.CRYPTO, 'Local meme coin.', 0.05, Volatility.EXTREME, 0, 'N/A', '#ec4899', 'CRYPTO'),
  createAsset('805', 'UltraToken', 'UTK', Sector.CRYPTO, 'Utility token for UltraTower.', 2.50, Volatility.HIGH, 0, 'N/A', '#3b82f6', 'CRYPTO'),

].map(c => ({
  ...c,
  history: generateInitialHistory(c.basePrice, c.volatility, c.sector)
}));

export const BRANDS: Brand[] = [
  // KNV Ecosystem - Tech
  { id: 'knv-1', name: 'KirkCom Systems', category: 'Electronics & Tech', description: 'Radiot, tukiasemat, päätelaitteet', parent: 'KNV' },
  { id: 'knv-2', name: 'Silvarn Robotics', category: 'Electronics & Tech', description: 'Automaatiolaitteet, teollisuusrobotit', parent: 'KNV' },
  { id: 'knv-3', name: 'Oxenbyte', category: 'Electronics & Tech', description: 'Palvelimet, KNV:n sisäiset tietokoneet', parent: 'KNV' },
  { id: 'knv-4', name: 'Norell Circuitry', category: 'Electronics & Tech', description: 'Piirikortti- ja elektroniikkamoduulit', parent: 'KNV' },
  
  // KNT Ecosystem
  { id: 'knt-1', name: 'Kastrel Optics', category: 'Defense Tech', description: 'Kamerasensorit, lämpökuvantimet', parent: 'KNT' },
  { id: 'knt-2', name: 'Vargen Systems', category: 'Defense Tech', description: 'Turvallisuusjärjestelmät ja valvontateknologia', parent: 'KNT' },
  { id: 'knt-3', name: 'Ferron Shieldworks', category: 'Defense Tech', description: 'Ballistiset suojat ja panssarointi', parent: 'KNT' },
  { id: 'knt-4', name: 'Starvon Tactical ENG.', category: 'Defense Tech', description: 'Taktiset varusteet ja pioneerikalusto', parent: 'KNT' },

  // Shared / Contractors
  { id: 'shared-1', name: 'Rauthlik Solutions', category: 'Engineering', description: 'Solutions provider for both KNV and KNT', parent: 'KNT' },

  // Food & Drink
  { id: 'fd-1', name: 'Norrik Grain Co.', category: 'Food & Drink', description: 'Kirkkonummen kauratuotteet, leivät, myslit' },
  { id: 'fd-2', name: 'KirkPort Fishline', category: 'Food & Drink', description: 'Järvikala-, lohi- ja säilykelinjasto' },
  { id: 'fd-3', name: 'Vellaro Foods', category: 'Food & Drink', description: 'Valmisruuat ja säilykkeet' },
  { id: 'fd-4', name: 'Orvento Dairy', category: 'Food & Drink', description: 'Maitotaloustuotteet, jogurtit, juustot' },
  { id: 'fd-5', name: 'Kaskenmarja', category: 'Food & Drink', description: 'Marjajuomat ja hillot' },
  { id: 'fd-6', name: 'PajuBrew', category: 'Food & Drink', description: 'Paikallinen virvoitus- ja energiajuomabrändi' },
  { id: 'fd-7', name: 'Kivilähde Natural', category: 'Food & Drink', description: 'Kivennäis- ja lähdevedet' },
  { id: 'fd-8', name: 'Kettel’s Pantry', category: 'Food & Drink', description: 'Välipalat ja peruskeksejä' },
  { id: 'fd-9', name: 'PajuHarvest', category: 'Food & Drink', description: 'Kasvis- ja hedelmäpakasteet' },
  { id: 'fd-10', name: 'Lunava Oils', category: 'Food & Drink', description: 'Ruokaöljyt ja paistinrasvat' },
  { id: 'fd-11', name: 'Tammer Drinks', category: 'Food & Drink', description: 'Virvoitusjuomat ja makuvedet' },
  { id: 'fd-12', name: 'KultaMylly', category: 'Food & Drink', description: 'Jauhot ja leipomotarvikkeet' },

  // Apparel
  { id: 'cl-1', name: 'Harmont Industries', category: 'Apparel', description: 'Työvaatteet, turvavarusteet' },
  { id: 'cl-2', name: 'Varlik Outfitter', category: 'Apparel', description: 'Ulkovaatteet ja talvivarusteet' },
  { id: 'cl-3', name: 'Ryvö Knitworks', category: 'Apparel', description: 'Villapaidat, pipot, huivit' },
  { id: 'cl-4', name: 'Kelman Workshop', category: 'Apparel', description: 'Raskaan käytön housut, takit' },
  { id: 'cl-5', name: 'Torken Utility', category: 'Apparel', description: 'Reput, laukut, kenttävarusteet' },
  { id: 'cl-6', name: 'Leafbound', category: 'Apparel', description: 'Siviilivaatteiden premium-linja' },

  // Home & Tools
  { id: 'hm-1', name: 'Solvanta Cleanline', category: 'Home', description: 'Pesuaineet, kodin kemikaalit' },
  { id: 'hm-2', name: 'Kvaston Tools', category: 'Home', description: 'Työkalu- ja pientarvikeyhtiö' },
  { id: 'hm-3', name: 'Merkall Lighting', category: 'Home', description: 'Valaisimet ja sähkötuotteet' },
  { id: 'hm-4', name: 'Tremura Furnish', category: 'Home', description: 'Peruskalusteet' }
];

export const PRODUCTS: Product[] = [
  // KNV Industrial Chemicals
  { id: 'knv-p1', name: 'Crysol-9', category: 'Industrial Chemical', description: 'Kylmäreaktiokemikaali metalli- ja testauskäyttöön. Erittäin syövyttävää.', manufacturer: 'KNV Chemical Div', price: 1250 },
  { id: 'knv-p2', name: 'Doxelene IR-4', category: 'Industrial Chemical', description: 'Rasvanpoisto- ja metallipuhdistuskemikaali raskaaseen teollisuuteen.', manufacturer: 'KNV Chemical Div', price: 450 },
  { id: 'knv-p3', name: 'Fermax Stabilon', category: 'Industrial Chemical', description: 'Raskaiden koneiden voiteluaine. Kestää ääriolosuhteita.', manufacturer: 'KNV Chemical Div', price: 280 },
  { id: 'knv-p4', name: 'Krutahl Compound B', category: 'Industrial Chemical', description: 'Rakennusmateriaalien kovetin. Käytetään bunkkereissa.', manufacturer: 'KNV Chemical Div', price: 890 },
  { id: 'knv-p5', name: 'Nexylate-R', category: 'Industrial Chemical', description: 'KNV:n oma korroosionkestävä pinnoite.', manufacturer: 'KNV Chemical Div', price: 1100 },
  { id: 'knv-p6', name: 'Vergon Sealant 220', category: 'Industrial Chemical', description: 'Teollisuustiiviste, pakkauskemikaali.', manufacturer: 'KNV Chemical Div', price: 150 },
  { id: 'knv-p7', name: 'Rimoxene', category: 'Industrial Chemical', description: 'Kenttäkäyttöön tarkoitettu polttoainepuhdistaja.', manufacturer: 'KNV Chemical Div', price: 75 },
  
  // Commodities
  { id: 'com-1', name: 'Grade A Grain (Ton)', category: 'Commodity', description: 'Standard Kirkkonummi Grain Reserve unit.', manufacturer: 'Maatalousosuus', price: 420 },
  { id: 'com-2', name: 'Refined Steel (Ton)', category: 'Commodity', description: 'Industrial grade steel for construction.', manufacturer: 'Kirkkimetalli Oy', price: 680 },
  { id: 'com-3', name: 'Industrial Water (1000L)', category: 'Commodity', description: 'Purified water for industrial use.', manufacturer: 'PureWater Oy', price: 15 },
  { id: 'com-4', name: 'Cobalt Ore (Kg)', category: 'Commodity', description: 'Raw cobalt ore from local mines.', manufacturer: 'CobaltCore', price: 35 },
  { id: 'com-5', name: 'Fuel Barrel (159L)', category: 'Commodity', description: 'Standard oil barrel for transport.', manufacturer: 'Kirkkofuel', price: 95 },
];