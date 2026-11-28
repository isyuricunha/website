export const sharedProjectConfig = {
  test: {
    globals: true,
    testTimeout: 10_000,
    // Vite must resolve Next.js imports against the consumer's test config.
    server: {
      deps: {
        inline: ['@isyuricunha/ui']
      }
    },
    exclude: ['**/node_modules/**', '**/e2e/**']
  }
}
