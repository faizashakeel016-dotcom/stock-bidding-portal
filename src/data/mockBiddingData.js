export const CURRENT_BIDDER = 'Northgate Trading'

export const CATEGORIES = ['Phones', 'Tablets', 'Laptops']
export const GRADES = ['A+', 'A', 'B']
export const WAREHOUSES = ['W04', 'W12', 'W23']
export const MANUFACTURERS = ['Apple', 'Samsung', 'Google', 'Lenovo']
export const LOCK_STATUSES = ['Unlocked', 'Locked']

export const emptyListingFilters = {
  warehouses: [],
  categories: [],
  grades: [],
  manufacturers: [],
  lockStatuses: [],
}

export const users = [
  { id: 1, name: 'Northgate Trading', email: 'bidder@demo.com', password: 'demo1234', role: 'bidder' },
  { id: 2, name: 'Portal Admin', email: 'admin@demo.com', password: 'admin1234', role: 'admin' },
]

export const schedules = [
  { id: 'SCH-03', name: 'Warehouse Round 3', opens: 'Dec 20, 2026 - 9:00 AM', closes: 'Dec 28, 2026 - 5:00 PM', status: 'Open' },
  { id: 'SCH-04', name: 'Warehouse Round 4', opens: 'Jan 5, 2027 - 9:00 AM', closes: 'Jan 10, 2027 - 5:00 PM', status: 'Upcoming' },
  { id: 'SCH-02', name: 'Warehouse Round 2', opens: 'Dec 1, 2026 - 9:00 AM', closes: 'Dec 8, 2026 - 5:00 PM', status: 'Closed' },
]

export const listings = [
  { id: 1, listingCode: 'STK-3001', title: 'Apple iPhone 13 128GB', category: 'Phones', manufacturer: 'Apple', grade: 'A+', warehouse: 'W23', lockStatus: 'Unlocked', quantity: 120, unit: 'pcs', startingRateUsd: 318, status: 'Open', scheduleId: 'SCH-03' },
  { id: 2, listingCode: 'STK-3002', title: 'Apple iPhone 11 128GB', category: 'Phones', manufacturer: 'Apple', grade: 'A', warehouse: 'W23', lockStatus: 'Locked', quantity: 85, unit: 'pcs', startingRateUsd: 142, status: 'Open', scheduleId: 'SCH-03' },
  { id: 3, listingCode: 'STK-3003', title: 'Samsung Galaxy S22 256GB', category: 'Phones', manufacturer: 'Samsung', grade: 'B', warehouse: 'W12', lockStatus: 'Unlocked', quantity: 60, unit: 'pcs', startingRateUsd: 205, status: 'Open', scheduleId: 'SCH-03' },
  { id: 4, listingCode: 'STK-3004', title: 'Google Pixel 7 128GB', category: 'Phones', manufacturer: 'Google', grade: 'A', warehouse: 'W12', lockStatus: 'Unlocked', quantity: 40, unit: 'pcs', startingRateUsd: 188, status: 'Open', scheduleId: 'SCH-03' },
  { id: 5, listingCode: 'STK-3005', title: 'Apple iPad 9th Gen 64GB', category: 'Tablets', manufacturer: 'Apple', grade: 'A', warehouse: 'W04', lockStatus: 'Unlocked', quantity: 75, unit: 'pcs', startingRateUsd: 165, status: 'Open', scheduleId: 'SCH-03' },
  { id: 6, listingCode: 'STK-3006', title: 'Lenovo ThinkPad T14', category: 'Laptops', manufacturer: 'Lenovo', grade: 'B', warehouse: 'W04', lockStatus: 'Unlocked', quantity: 30, unit: 'pcs', startingRateUsd: 310, status: 'Open', scheduleId: 'SCH-03' },
  { id: 7, listingCode: 'STK-4001', title: 'Apple iPhone 14 Pro 256GB', category: 'Phones', manufacturer: 'Apple', grade: 'A+', warehouse: 'W23', lockStatus: 'Unlocked', quantity: 50, unit: 'pcs', startingRateUsd: 612, status: 'Upcoming', scheduleId: 'SCH-04' },
  { id: 8, listingCode: 'STK-2001', title: 'Apple iPhone 12 64GB', category: 'Phones', manufacturer: 'Apple', grade: 'A', warehouse: 'W23', lockStatus: 'Unlocked', quantity: 100, unit: 'pcs', startingRateUsd: 215, status: 'Closed', scheduleId: 'SCH-02' },
  { id: 9, listingCode: 'STK-2002', title: 'Google Pixel 6a 128GB', category: 'Phones', manufacturer: 'Google', grade: 'B', warehouse: 'W12', lockStatus: 'Locked', quantity: 70, unit: 'pcs', startingRateUsd: 96, status: 'Closed', scheduleId: 'SCH-02' },
]

export const bids = [
  { bidRef: 'BID-1001', userId: 1, bidder: 'Northgate Trading', listingCode: 'STK-2001', title: 'Apple iPhone 12 64GB', rateUsd: 228, quantity: 100, totalUsd: 22800, status: 'Won', timestamp: 'Dec 5, 2026 - 11:00 AM' },
  { bidRef: 'BID-1002', userId: 1, bidder: 'Northgate Trading', listingCode: 'STK-2002', title: 'Google Pixel 6a 128GB', rateUsd: 99, quantity: 70, totalUsd: 6930, status: 'Lost', timestamp: 'Dec 6, 2026 - 2:00 PM' },
  { bidRef: 'BID-1003', userId: 3, bidder: 'Harbor Supply Co', listingCode: 'STK-2002', title: 'Google Pixel 6a 128GB', rateUsd: 104, quantity: 70, totalUsd: 7280, status: 'Won', timestamp: 'Dec 7, 2026 - 12:00 PM' },
  { bidRef: 'BID-1004', userId: 1, bidder: 'Northgate Trading', listingCode: 'STK-3002', title: 'Apple iPhone 11 128GB', rateUsd: 145, counterRateUsd: 149, quantity: 40, totalUsd: 5800, status: 'Countered', timestamp: 'Dec 20, 2026 - 1:00 PM' },
  { bidRef: 'BID-1005', userId: 1, bidder: 'Northgate Trading', listingCode: 'STK-3001', title: 'Apple iPhone 13 128GB', rateUsd: 325, quantity: 30, totalUsd: 9750, status: 'In Cart', timestamp: 'Dec 21, 2026 - 10:00 AM' },
  { bidRef: 'BID-1006', userId: 1, bidder: 'Northgate Trading', listingCode: 'STK-3005', title: 'Apple iPad 9th Gen 64GB', rateUsd: 168, quantity: 25, totalUsd: 4200, status: 'Submitted', timestamp: 'Dec 21, 2026 - 3:00 PM' },
  { bidRef: 'BID-1007', userId: 3, bidder: 'Harbor Supply Co', listingCode: 'STK-3001', title: 'Apple iPhone 13 128GB', rateUsd: 322, quantity: 60, totalUsd: 19320, status: 'Submitted', timestamp: 'Dec 21, 2026 - 4:00 PM' },
]

export const results = [
  { listingCode: 'STK-2001', title: 'Apple iPhone 12 64GB', winningBidRef: 'BID-1001', winningRateUsd: 228, winningQuantity: 100 },
  { listingCode: 'STK-2002', title: 'Google Pixel 6a 128GB', winningBidRef: 'BID-1003', winningRateUsd: 104, winningQuantity: 70 },
]

export const orders = [
  { orderRef: 'PO-5001', userId: 1, bidRef: 'BID-1001', listingCode: 'STK-2001', title: 'Apple iPhone 12 64GB', rateUsd: 228, quantity: 100, totalUsd: 22800, status: 'Awarded', date: 'Dec 10, 2026 - 10:00 AM' },
]

// Aliases so App.jsx and other components work without errors
export const initialSchedules = schedules
export const initialListings = listings
export const initialBids = bids
export const initialResults = results
export const initialOrders = orders

export function formatUsd(value) {
  return '$' + Number(value).toFixed(2)
}

export const statusColors = {
  Open: 'bg-green-100 text-green-800',
  Upcoming: 'bg-amber-100 text-amber-800',
  Closed: 'bg-slate-200 text-slate-700',
  Submitted: 'bg-amber-100 text-amber-800',
  Countered: 'bg-blue-100 text-blue-800',
  'In Cart': 'bg-slate-200 text-slate-800',
  Ordered: 'bg-slate-200 text-slate-800',
  Declined: 'bg-slate-200 text-slate-600',
  Won: 'bg-green-100 text-green-800',
  Lost: 'bg-red-100 text-red-800',
  Awarded: 'bg-green-100 text-green-800',
  'Pending Award': 'bg-amber-100 text-amber-800',
  'Not Awarded': 'bg-red-100 text-red-800',
}