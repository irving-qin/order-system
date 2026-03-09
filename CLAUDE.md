# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WeChat Mini Program for a restaurant chain — supports **dine-in ordering**, **takeout**, and **dine-in + partial takeaway**. Includes customer-facing ordering, user management with loyalty points, and a staff/owner admin backend. Currently uses local Mock data (no server); the `utils/api.js` layer is designed to be swapped for real API calls later.

## Development Setup

- **IDE**: WeChat Developer Tools (微信开发者工具)
- **AppID**: Set in `project.config.json` (`appid` field) — replace `"your-appid-here"` with real AppID
- **Preview**: Open this project folder directly in WeChat Developer Tools, use Simulator or Preview
- **No build step**: Native WeChat Mini Program, no npm/webpack — files are used directly

## Architecture

### Data Flow
```
Mock Data (mock/*.js) → API Layer (utils/api.js) → Pages → Components
                         ↑ reads/writes
                    wx.Storage (runtime state)
```

- **`utils/api.js`** is the single data access layer. All pages go through it. To connect a real backend, only this file needs to change.
- **`app.js` globalData** holds runtime state: `userInfo`, `role`, `cartItems`, `currentStoreId`. Pages read from globalData and call `app.saveCart()` after mutations.
- **`wx.setStorageSync`** persists cart, user info, orders, and preferences across sessions.

### Role-Based Permission System (`utils/auth.js`)
Three roles: `guest` (default), `staff`, `owner` (inherits all staff permissions).
- Staff/owner log in via employee number + password (mock: staffNo `S2024001`/`123456` for staff, `M2024001`/`123456` for owner)
- Owner can assign roles and fine-grained permissions (`canManageMenu`, `canManageOrders`, `canManageReviews`) to staff
- All roles can place orders — staff/owner get an extra "管理后台" entry in profile page

### Multi-Store Architecture
- Dishes have a `storeMenus` map keyed by `storeId`, each with independent `price` and `available`
- Switching stores clears the cart (with user confirmation)
- Orders, banners, and stats are all store-scoped

### Cart Logic (`utils/cart.js`)
- Cart items stored in `app.globalData.cartItems` and synced to Storage
- Each item tracks: `dishId`, `name`, `price`, `thumbnail`, `quantity`, `isPack` (for takeaway packing), `storeId`
- `getCartSummary()` returns split totals for dine-in items vs pack items, plus pack fee calculation

## Key Pages

### Customer-Facing (TabBar)
| Tab | Page | Key Features |
|-----|------|-------------|
| 点餐 | `pages/index` | Store selector → banner swiper → search → category sidebar + dish list with hot tags → cart-bar |
| 订单 | `pages/order-list` | Search + status tabs → order cards |
| 我的 | `pages/profile` | User info, birthday (one-time), points, favorites, addresses (max 10), preferences, feedback |

### Order Flow
`index` → `cart` (qty +/-, pack toggle, dine/takeout) → `order-confirm` (address/table, notes, points deduction) → `order-detail` (notes append, review after completion)

### Admin Pages (`pages/admin*`)
All require staff/owner role. Owner-only pages: `admin-users`, `admin-permissions`, `admin-stores`.

| Page | Function |
|------|----------|
| `admin` | Dashboard with birthday alerts, quick stats |
| `admin-orders` | Accept, update status, partial refund |
| `admin-reviews` | Toggle review `visible` field (controls what customers see) |
| `admin-messages` | Customer feedback inbox, staff sees "店员" messages, owner sees all |
| `admin-menu` | CRUD dishes with multi-image upload, per-store pricing |
| `admin-banners` | Manage swiper images per store |
| `admin-users` | View all accounts, assign roles (owner only) |
| `admin-permissions` | Configure staff permission switches (owner only) |
| `admin-stores` | Manage store info (owner only) |

## Custom Components

| Component | Location | Used By |
|-----------|----------|---------|
| `menu-item` | `components/menu-item/` | index, favorites |
| `cart-bar` | `components/cart-bar/` | index |
| `order-card` | `components/order-card/` | order-list |

## Conventions

- **Styling**: rpx units throughout, theme color `#E64340`, global utility classes in `app.wxss`
- **Data**: All monetary values are numbers in yuan (e.g., `28.5`), formatted with `util.formatPrice()` for display
- **IDs**: Generated via `util.generateId()` (random string), order numbers via `util.generateOrderNo()`
- **Images**: Dishes have separate full-size `images[]` and `thumbnail` paths. TabBar icons need real PNG files in `images/` folder (placeholders currently)
- **Mock login**: Phone verification code is always `1234`. Staff accounts: `S2024001`/`123456` (staff), `M2024001`/`123456` (owner)

## Important Business Rules

- Birthday can only be set once per user — reset requires staff action in admin-users
- Points: earn 1 per yuan spent, redeem at 100 points = ¥1
- Addresses: max 10 per user, one default
- Order notes: appendable before completion only; review: one per order after completion
- Hot tags: today ≥20 orders = "今日爆款", week ≥100 = "本周热销", month ≥300 = "月度人气"
- Pack fee: ¥0.50 per packed item; delivery fee: ¥5 flat for takeout
- Review visibility controlled by `visible` field — staff toggle in admin-reviews
- Feedback routing: users choose "店员" or "店老板" as recipient
