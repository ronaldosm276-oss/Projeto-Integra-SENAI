/**
 * Interruptor entre a demonstracao (localStorage) e a API real.
 * Hoje todos os services leem o DemoDataService. Quando o backend existir,
 * cada service passa a usar HttpClient quando useApi for true.
 */
export const APP_CONFIG: { useApi: boolean; apiBaseUrl: string } = {
  useApi: false,
  apiBaseUrl: '',
};