import { initializeApp } from "firebase-admin/app";
initializeApp();

export { setRole } from "./setRole";
export { llmGenerate } from "./llmGenerate";
export { onPostWritten } from "./onPostWritten";
