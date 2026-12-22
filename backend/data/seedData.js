const listings = [
  { id: 1, listingCode: "STK-3001", title: "Apple iPhone 13 128GB", category: "Phones", manufacturer: "Apple", grade: "A+", warehouse: "W23", lockStatus: "Unlocked", quantity: 120, unit: "pcs", startingRateUsd: 318, status: "Open", scheduleId: "SCH-03" },
  { id: 2, listingCode: "STK-3002", title: "Apple iPhone 11 128GB", category: "Phones", manufacturer: "Apple", grade: "A", warehouse: "W23", lockStatus: "Locked", quantity: 85, unit: "pcs", startingRateUsd: 142, status: "Open", scheduleId: "SCH-03" },
  { id: 3, listingCode: "STK-3003", title: "Samsung Galaxy S22 256GB", category: "Phones", manufacturer: "Samsung", grade: "B", warehouse: "W12", lockStatus: "Unlocked", quantity: 60, unit: "pcs", startingRateUsd: 205, status: "Open", scheduleId: "SCH-03" },
  { id: 4, listingCode: "STK-3004", title: "Google Pixel 7 128GB", category: "Phones", manufacturer: "Google", grade: "A", warehouse: "W12", lockStatus: "Unlocked", quantity: 40, unit: "pcs", startingRateUsd: 188, status: "Open", scheduleId: "SCH-03" },
  { id: 5, listingCode: "STK-3005", title: "Apple iPad 9th Gen 64GB", category: "Tablets", manufacturer: "Apple", grade: "A", warehouse: "W04", lockStatus: "Unlocked", quantity: 75, unit: "pcs", startingRateUsd: 165, status: "Open", scheduleId: "SCH-03" },
  { id: 6, listingCode: "STK-3006", title: "Lenovo ThinkPad T14", category: "Laptops", manufacturer: "Lenovo", grade: "B", warehouse: "W04", lockStatus: "Unlocked", quantity: 30, unit: "pcs", startingRateUsd: 310, status: "Open", scheduleId: "SCH-03" },
  { id: 7, listingCode: "STK-4001", title: "Apple iPhone 14 Pro 256GB", category: "Phones", manufacturer: "Apple", grade: "A+", warehouse: "W23", lockStatus: "Unlocked", quantity: 50, unit: "pcs", startingRateUsd: 612, status: "Upcoming", scheduleId: "SCH-04" },
  { id: 8, listingCode: "STK-2001", title: "Apple iPhone 12 64GB", category: "Phones", manufacturer: "Apple", grade: "A", warehouse: "W23", lockStatus: "Unlocked", quantity: 100, unit: "pcs", startingRateUsd: 215, status: "Closed", scheduleId: "SCH-02" },
  { id: 9, listingCode: "STK-2002", title: "Google Pixel 6a 128GB", category: "Phones", manufacturer: "Google", grade: "B", warehouse: "W12", lockStatus: "Locked", quantity: 70, unit: "pcs", startingRateUsd: 96, status: "Closed", scheduleId: "SCH-02" },
];

const bids = [
  { bidRef: "BID-1001", userId: "seed-northgate", bidder: "Northgate Trading", listingCode: "STK-2001", title: "Apple iPhone 12 64GB", rateUsd: 228, quantity: 100, totalUsd: 22800, status: "Won", timestamp: "Dec 5, 2026 - 11:00 AM" },
  { bidRef: "BID-1002", userId: "seed-northgate", bidder: "Northgate Trading", listingCode: "STK-2002", title: "Google Pixel 6a 128GB", rateUsd: 99, quantity: 70, totalUsd: 6930, status: "Lost", timestamp: "Dec 6, 2026 - 2:00 PM" },
  { bidRef: "BID-1003", userId: "seed-harbor", bidder: "Harbor Supply Co", listingCode: "STK-2002", title: "Google Pixel 6a 128GB", rateUsd: 104, quantity: 70, totalUsd: 7280, status: "Won", timestamp: "Dec 7, 2026 - 12:00 PM" },
  { bidRef: "BID-1004", userId: "seed-northgate", bidder: "Northgate Trading", listingCode: "STK-3002", title: "Apple iPhone 11 128GB", rateUsd: 145, counterRateUsd: 149, quantity: 40, totalUsd: 5800, status: "Countered", timestamp: "Dec 20, 2026 - 1:00 PM" },
  { bidRef: "BID-1005", userId: "seed-northgate", bidder: "Northgate Trading", listingCode: "STK-3001", title: "Apple iPhone 13 128GB", rateUsd: 325, quantity: 30, totalUsd: 9750, status: "In Cart", timestamp: "Dec 21, 2026 - 10:00 AM" },
  { bidRef: "BID-1006", userId: "seed-northgate", bidder: "Northgate Trading", listingCode: "STK-3005", title: "Apple iPad 9th Gen 64GB", rateUsd: 168, quantity: 25, totalUsd: 4200, status: "Submitted", timestamp: "Dec 21, 2026 - 3:00 PM" },
  { bidRef: "BID-1007", userId: "seed-harbor", bidder: "Harbor Supply Co", listingCode: "STK-3001", title: "Apple iPhone 13 128GB", rateUsd: 322, quantity: 60, totalUsd: 19320, status: "Submitted", timestamp: "Dec 21, 2026 - 4:00 PM" },
];

module.exports = { listings, bids };
