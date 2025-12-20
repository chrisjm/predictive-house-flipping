# Testing

This project uses [Vitest](https://vitest.dev) with [@testing-library/svelte](https://testing-library.com/docs/svelte-testing-library/intro/) and Happy DOM.

## Running tests

```bash
npm run test          # single run
npm run test:watch    # watch mode
npm run test:coverage # includes coverage reports in coverage/
```

## Current coverage

- Stores: `appState`, `themeStore`
- Components: `Colonphon`, `YearControl`

## Next priorities

1. Map & data stores: `mapStore`, `trendStore`
2. High-interaction components: `Map`, `MobileControlsBar`, `Sidebar`, `ProductTour`
3. Chart components: `TrendCharts`, `StackedBarChart`, `LineChart`
4. API route contracts under `src/routes/api`

Aim to add regression tests when fixing bugs and when introducing new UI components.
