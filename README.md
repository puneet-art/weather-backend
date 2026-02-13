# Weather App

## Setup

1.  **Install Dependencies:**
    ```bash
    pnpm install
    cd mobile
    pnpm install
    cd ..
    ```

2.  **Environment Variables:**
    - Open `.env` file.
    - Add your OpenWeatherMap API Key: `WEATHER_API_KEY=your_key_here`.
    - The Database password is set to `123456`.

3.  **Run Database (Docker):**
    ```bash
    docker-compose up -d
    ```
    *If you have a local PostgreSQL running with password `123456`, you can skip this.*

4.  **Run Backend:**
    ```bash
    pnpm start:dev
    ```

5.  **Run Mobile App:**
    ```bash
    cd mobile
    npx expo start
    ```
