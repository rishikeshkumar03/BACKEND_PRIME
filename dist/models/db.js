"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const config_1 = require("../config");
const DATA_DIR = path_1.default.resolve(__dirname, '../../data');
const DB_FILE = path_1.default.join(DATA_DIR, 'db.json');
// Ensure data directory exists
if (!fs_1.default.existsSync(DATA_DIR)) {
    fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
}
const defaultVehicles = [
    // SUV Category
    {
        id: 'veh-suv-1',
        name: 'Toyota Innova Crysta',
        category: 'SUV',
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
        seats: 7,
        luggage: 4,
        transmission: 'Manual',
        fuel: 'Diesel',
        ac: true,
        features: ['Plush Captain Seats', 'Rear AC Vents', 'Spacious Legroom', 'Charging Ports', 'High Ground Clearance'],
        isAvailable: true,
        orderIndex: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-suv-2',
        name: 'Mahindra Scorpio-N',
        category: 'SUV',
        image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
        seats: 7,
        luggage: 4,
        transmission: 'Manual',
        fuel: 'Diesel',
        ac: true,
        features: ['Commanding Seating', 'Dual Zone Climate', 'Tough Terrain Ready', 'Rear Parking Assist', 'Power Windows'],
        isAvailable: true,
        orderIndex: 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-suv-3',
        name: 'Maruti Suzuki Ertiga',
        category: 'SUV',
        image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=900&q=80',
        seats: 7,
        luggage: 3,
        transmission: 'Manual',
        fuel: 'CNG',
        ac: true,
        features: ['Flexible 3-Row Seating', 'Rear AC with Controls', 'Economical Travel', 'Smooth Highway Ride', 'Music System'],
        isAvailable: true,
        orderIndex: 3,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    // SEDAN Category
    {
        id: 'veh-sedan-1',
        name: 'Maruti Suzuki Dzire',
        category: 'SEDAN',
        image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=900&q=80',
        seats: 5,
        luggage: 3,
        transmission: 'Manual',
        fuel: 'Petrol',
        ac: true,
        features: ['Comfortable Rear Bench', 'Large Boot Space', 'High Fuel Efficiency', 'Air Conditioned', 'Bluetooth Audio'],
        isAvailable: true,
        orderIndex: 4,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-sedan-2',
        name: 'Honda City',
        category: 'SEDAN',
        image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
        seats: 5,
        luggage: 3,
        transmission: 'Automatic',
        fuel: 'Petrol',
        ac: true,
        features: ['Executive Comfort', 'Silent Cabin', 'Sunroof Feature', 'Rear Armrest with Cupholders', 'Supreme Ride Quality'],
        isAvailable: true,
        orderIndex: 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-sedan-3',
        name: 'Hyundai Aura',
        category: 'SEDAN',
        image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
        seats: 5,
        luggage: 2,
        transmission: 'Manual',
        fuel: 'CNG',
        ac: true,
        features: ['Compact Sedan Agility', 'Rear AC Vents', 'Excellent Mileage', 'Clean Interior', 'Mobile Connectivity'],
        isAvailable: true,
        orderIndex: 6,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    // MINI CARS Category
    {
        id: 'veh-mini-1',
        name: 'Maruti Suzuki WagonR',
        category: 'MINI',
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
        seats: 5,
        luggage: 2,
        transmission: 'Manual',
        fuel: 'CNG',
        ac: true,
        features: ['Tall Boy Design', 'Easy City Maneuverability', 'Budget Friendly', 'Spacious Headroom', 'Quick Local Rides'],
        isAvailable: true,
        orderIndex: 7,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-mini-2',
        name: 'Maruti Suzuki Alto K10',
        category: 'MINI',
        image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
        seats: 4,
        luggage: 2,
        transmission: 'Manual',
        fuel: 'Petrol',
        ac: true,
        features: ['Economical Travel', 'Compact Footprint', 'Reliable Commute', 'Chilled Air Conditioning', 'Budget Friendly'],
        isAvailable: true,
        orderIndex: 8,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'veh-mini-3',
        name: 'Tata Tiago',
        category: 'MINI',
        image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=900&q=80',
        seats: 5,
        luggage: 2,
        transmission: 'Manual',
        fuel: 'Petrol',
        ac: true,
        features: ['4-Star Safety Build', 'Sturdy Ride', 'Premium Cabin Feel', 'Harman Audio System', 'Comfortable Suspension'],
        isAvailable: true,
        orderIndex: 9,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
const defaultSchema = {
    bookings: [],
    vehicles: defaultVehicles,
    ownerConfig: {
        owner1Name: 'Rajeev Kumar',
        owner1Phone: '9153711640',
        owner1Whatsapp: '9153711640',
        owner2Name: 'Deepak Kumar',
        owner2Phone: '93273 67770',
        owner2Whatsapp: '9327367770',
        updatedAt: new Date().toISOString(),
    },
    evolutionConfig: {
        apiUrl: config_1.config.evolution.apiUrl,
        apiKey: config_1.config.evolution.apiKey,
        instanceName: config_1.config.evolution.instanceName,
        autoNotify: config_1.config.evolution.autoNotify,
        connected: false,
        lastChecked: new Date().toISOString(),
    },
    auditLogs: [
        {
            id: 'log-init',
            ownerName: 'System',
            ownerPhone: '0000000000',
            action: 'SYSTEM_INITIALIZED',
            details: 'Prime Taxi One Way database initialized with default fleet and owner configuration.',
            timestamp: new Date().toISOString(),
            ip: '127.0.0.1',
        },
    ],
};
class JsonDatabase {
    memoryCache;
    constructor() {
        this.memoryCache = this.readFromDisk();
    }
    readFromDisk() {
        try {
            if (fs_1.default.existsSync(DB_FILE)) {
                const raw = fs_1.default.readFileSync(DB_FILE, 'utf-8');
                const parsed = JSON.parse(raw);
                return {
                    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
                    vehicles: Array.isArray(parsed.vehicles) && parsed.vehicles.length ? parsed.vehicles : defaultVehicles,
                    ownerConfig: parsed.ownerConfig || defaultSchema.ownerConfig,
                    evolutionConfig: parsed.evolutionConfig || defaultSchema.evolutionConfig,
                    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
                };
            }
        }
        catch (e) {
            console.error('[DB] Error reading DB file, falling back to default schema:', e);
        }
        this.writeToDisk(defaultSchema);
        return defaultSchema;
    }
    writeToDisk(data) {
        try {
            const tempFile = `${DB_FILE}.tmp`;
            fs_1.default.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
            fs_1.default.renameSync(tempFile, DB_FILE);
        }
        catch (e) {
            console.error('[DB] Error writing to DB file:', e);
        }
    }
    // Bookings Methods
    getBookings() {
        return [...this.memoryCache.bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    getBookingById(id) {
        return this.memoryCache.bookings.find((b) => b.id === id || b.referenceId === id);
    }
    addBooking(booking) {
        this.memoryCache.bookings.unshift(booking);
        this.writeToDisk(this.memoryCache);
        return booking;
    }
    updateBooking(id, updates) {
        const idx = this.memoryCache.bookings.findIndex((b) => b.id === id || b.referenceId === id);
        if (idx === -1)
            return null;
        this.memoryCache.bookings[idx] = {
            ...this.memoryCache.bookings[idx],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.writeToDisk(this.memoryCache);
        return this.memoryCache.bookings[idx];
    }
    // Vehicles Methods
    getVehicles() {
        return [...this.memoryCache.vehicles].sort((a, b) => a.orderIndex - b.orderIndex);
    }
    getVehicleById(id) {
        return this.memoryCache.vehicles.find((v) => v.id === id);
    }
    addVehicle(vehicle) {
        this.memoryCache.vehicles.push(vehicle);
        this.writeToDisk(this.memoryCache);
        return vehicle;
    }
    updateVehicle(id, updates) {
        const idx = this.memoryCache.vehicles.findIndex((v) => v.id === id);
        if (idx === -1)
            return null;
        this.memoryCache.vehicles[idx] = {
            ...this.memoryCache.vehicles[idx],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.writeToDisk(this.memoryCache);
        return this.memoryCache.vehicles[idx];
    }
    deleteVehicle(id) {
        const initLen = this.memoryCache.vehicles.length;
        this.memoryCache.vehicles = this.memoryCache.vehicles.filter((v) => v.id !== id);
        if (this.memoryCache.vehicles.length !== initLen) {
            this.writeToDisk(this.memoryCache);
            return true;
        }
        return false;
    }
    // Owner Config Methods
    getOwnerConfig() {
        return { ...this.memoryCache.ownerConfig };
    }
    updateOwnerConfig(updates) {
        this.memoryCache.ownerConfig = {
            ...this.memoryCache.ownerConfig,
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        this.writeToDisk(this.memoryCache);
        return this.memoryCache.ownerConfig;
    }
    // Evolution Config Methods
    getEvolutionConfig() {
        return { ...this.memoryCache.evolutionConfig };
    }
    updateEvolutionConfig(updates) {
        this.memoryCache.evolutionConfig = {
            ...this.memoryCache.evolutionConfig,
            ...updates,
        };
        this.writeToDisk(this.memoryCache);
        return this.memoryCache.evolutionConfig;
    }
    // Audit Logs Methods
    getAuditLogs(limit = 100) {
        return [...this.memoryCache.auditLogs]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, limit);
    }
    addAuditLog(entry) {
        const log = {
            id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            ...entry,
        };
        this.memoryCache.auditLogs.unshift(log);
        if (this.memoryCache.auditLogs.length > 500) {
            this.memoryCache.auditLogs = this.memoryCache.auditLogs.slice(0, 500);
        }
        this.writeToDisk(this.memoryCache);
        return log;
    }
}
exports.db = new JsonDatabase();
