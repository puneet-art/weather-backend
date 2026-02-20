# Weather Backend Development Journey

Yeh document is project ki development process, aane wali huddles (problems), aur unke solutions ko detail mein batata hai.

## 🚀 Project Overview
Humne ek Weather Backend banaya hai jo **NestJS**, **Prisma**, aur **OpenWeatherMap API** ka use karta hai. Iska main goal weather data provide karna aur caching ke zariye API calls ko optimize karna hai.

---

## 🛠 Tech Stack Selection
*   **Framework**: NestJS (v11+)
*   **Language**: TypeScript
*   **Database**: SQLite (via Prisma) - *Initially PostgreSQL was planned.*
*   **Caching**: `cache-manager` (Standard NestJS) - *Initially Redis was planned.*
*   **HTTP Client**: `ky` (Modern fetch-based library)

---

## 🚧 Challenges (Huddles) & Resolutions

### 1. Redis Module Resolution Error 🧩
**Problem**: Shuruat mein humne `@songkeys/nestjs-redis` ka use karne ki koshish ki thi, lekin module resolution fail ho raha tha. Is wajah se app start nahi ho pa rahi thi.
**Resolution**: Humne complexity kam karne ke liye aur standard approach follow karne ke liye `@nestjs/cache-manager` ka use kiya. Isse caching simple aur stable ho gayi.

### 2. Database Migration & SQLite Transition 🗄️
**Problem**: PostgreSQL ko setup karne ke liye Docker aur connection strings ki zarurat thi, jo development process ko slow kar raha tha.
**Resolution**: Humne **SQLite** par switch kiya (`prisma/dev.db`). Yeh bina kisi extra setup ke chalti hai aur development ke liye best hai. Humne Prisma generator aur schema ko accordingly update kiya.

### 3. Prisma Version Conflict (Most Important) ⚠️
**Problem**: Prisma ke purane versions (v5.x) NestJS 11 aur TypeScript 5.9 ke saath kuch peer dependency errors aur type mismatches de rahe the.
**Resolution**: Humne Prisma ko **v6.19.2** (latest compatible version) par upgrade kiya. 
*   **Kyu kiya?**: NestJS 11 modern ES modules aur high-level TypeScript types use karta hai, jiske liye Prisma 6 better support provide karta hai. Isse "module not found" aur type errors solve ho gaye.

### 4. OpenWeatherMap API & Rate Limiting ☁️
**Problem**: Baar-baar weather fetch karne se API rate limit exhaust ho sakti thi.
**Resolution**: 
*   **Caching Strategy**: Humne 3-hour (10800000ms) ka TTL (Time To Live) set kiya. Ek baar city search hone par uska data 3 ghante tak memory mein rehta hai.
*   **API Tracker**: `WeatherService` mein ek `apiCallCount` variable aur database logging (`WeatherLog`) banayi taaki hum analyze kar sakein ki kitne calls real API par ja rahe hain aur kitne cache se aa rahe hain.

---

## 🏗️ How it was Built (Step-by-Step)
1.  **Project Init**: `nest new weather-backend` ka use karke boilerplate create kiya.
2.  **Prisma Setup**: Prisma install karke `schema.prisma` mein `WeatherLog` model banaya.
3.  **Core Services**: `WeatherService` banaya jisme `ky` client se data fetch karne ka logic likha.
4.  **Logging**: Har API call aur cache hit ko database mein save karne ke liye `logAction` function banaya.
5.  **Controller Design**: Clean REST API endpoints (`/weather/current`, `/weather/forecast`, `/weather/logs`) provide kiye.

---

## 💡 Key Learnings
*   Hamesha version compatibility (Prisma vs NestJS) check karni chahiye.
*   Starting mein development speed ke liye SQLite ek great option hai.
*   Caching sirf speed nahi badhati, balki external API costs aur limits ko bhi manage karti hai.
