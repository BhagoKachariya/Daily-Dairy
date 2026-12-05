# Office Hours — React Time Tracker

A small React + Vite app to record daily clock-in and clock-out times. It deducts a fixed 30-minute lunch break and 15-minute tea break, calculates net working time against an 8h 30m daily target, and provides day-wise/month-wise reports.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy to Vercel

Import this folder/repository into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Notes

- Records are stored in the browser's localStorage on the device/browser where they are entered.
- A full office span is calculated as clock-out minus clock-in, less 45 minutes of fixed breaks.
- Target is 510 net minutes (8h 30m), so a full day including breaks requires 9h 15m between clock-in and clock-out.
