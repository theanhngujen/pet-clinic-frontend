# Customer lookup prototype

Interactive React prototype for the [front desk UI spec](../../docs/ui/customer-lookup.md). The demo starts in Vietnamese and offers an English toggle. Sample Customers and request outcomes live in the browser's memory.

From the repository root on first use:

```sh
npm --prefix prototypes/customer-lookup ci
```

Start the prototype:

```sh
npm --prefix prototypes/customer-lookup run dev
```

Open the local URL printed by Vite. In **Tình huống thử**, select a scenario and click **Nạp tình huống**, then take the actions in the main screen. **Đặt lại** clears the screen and restores the initial sample data. To check the production bundle locally, run `npm --prefix prototypes/customer-lookup run build`.
