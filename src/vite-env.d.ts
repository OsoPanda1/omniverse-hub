/// <reference types="vite/client" />

// Opcional: activa modo estricto de tipos para env de Vite
// interface ViteTypeOptions {
//   // strictImportMetaEnv: unknown
// }

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_MSR_ENDPOINT: string;
  readonly VITE_ENVIRONMENT: "local" | "dev" | "stg" | "prod";
  // agrega aquí cualquier otra variable que uses
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
