## 2024-05-24 - [Unvalidated Project Imports]
**Vulnerability:** The `importProject` function in `data/repository.ts` blindly parsed JSON and saved it to IndexedDB without validation.
**Learning:** Client-side storage (IndexedDB) needs input validation just like server-side DBs, especially when importing files that can be crafted by attackers to cause DoS or injection.
**Prevention:** Always validate and sanitize imported data structures against a strict schema before persisting.

## 2026-02-05 - [Strict Settings Validation]
**Vulnerability:** The `importProject` function allowed the `settings` object to bypass validation, potentially allowing state pollution or injection of invalid data types into the application state.
**Learning:** Even non-executable data like "settings" must be strictly validated against a schema to prevent logic errors and state corruption. Whitelisting valid properties is safer than blacklisting.
**Prevention:** Implemented `validateAnimationSettings` using a strict whitelist approach, ensuring only known, typed properties are accepted.

## 2026-02-06 - [Object URL Resource Management]
**Vulnerability:** The application created blob URLs using `URL.createObjectURL` for file exports but failed to revoke them.
**Learning:** Browser memory leaks (Blob store) can accumulate if Object URLs are not revoked, potentially leading to performance degradation or denial of service in long-running sessions.
**Prevention:** Always pair `URL.createObjectURL` with `URL.revokeObjectURL` (typically after usage or in a cleanup effect). Used `setTimeout` to delay revocation slightly ensuring download initialization.

## 2026-02-07 - [Third-Party Data Leak via QR Code]
**Vulnerability:** The "Crystal Link" feature sent internal artifact IDs and user IP addresses to a third-party service (`api.qrserver.com`) to generate QR codes.
**Learning:** Using external APIs for simple tasks (like QR generation) can inadvertently leak private user data (IPs, IDs, potential metadata) without consent.
**Prevention:** Avoid third-party dependencies for sensitive data handling. If a feature (like mobile preview) is incomplete or broken, it's safer to remove it than to leave it in a vulnerable state. Removed the feature until a secure, local implementation is feasible.

## 2026-02-08 - [Insecure Environment Variable Handling]
**Vulnerability:** The application attempted to access `process.env.API_KEY` in client-side code, which is invalid in Vite/browser environments and encourages hardcoding secrets or incorrect build configuration that could leak keys.
**Learning:** Client-side applications handle environment variables differently than Node.js. Accessing `process.env` directly is a backend pattern that fails or leaks data in frontend code.
**Prevention:** Always use `import.meta.env` (for Vite) and prefix variables with `VITE_` to explicitly opt-in to exposing them.

## 2025-02-12 - [AI Output Validation]
**Vulnerability:** The application blindly parsed and used JSON output from the Gemini AI service (`generateSliceData`, `generateSkeleton`, `generatePalette`). This could allow prompt injection attacks to introduce malicious data structures or logic bombs into the application state.
**Learning:** LLM outputs are "untrusted user input" and must be validated just like any other external API or user form data. The probabilistic nature of LLMs makes them prone to returning unexpected structures.
**Prevention:** Implemented strict schema validation functions (`validateSliceData`, etc.) in `utils/validation.ts` that whitelist allowed properties and types. Applied these validators immediately after parsing AI responses.

## 2026-02-14 - [Client-Side Resource Exhaustion via Imports]
**Vulnerability:** The `importProject` function processed the entire `history` array from an imported file without limits. A malicious file with millions of entries could cause the browser tab to freeze (DoS) during validation or storage.
**Learning:** Local-first applications that import user data must enforce strict quantity limits (e.g., array length) *before* expensive processing or storage operations to prevent resource exhaustion.
**Prevention:** Enforced `MAX_HISTORY_ITEMS` limit in `validateImportedProject` by slicing the input array, and `MAX_PROMPT_LENGTH` to cap individual data size.

## 2026-02-16 - [Deep Import Validation & DoS Prevention]
**Vulnerability:** The project import function (`validateImportedProject`) lacked limits on nested array sizes (skeletons, palettes) and did not validate URL schemes for image assets.
**Learning:** Maliciously crafted JSON files could cause client-side Denial of Service (DoS) by exploiting unlimited loops during validation, or perform SSRF/tracking via external image URLs.
**Prevention:** Enforced strict numeric limits (`MAX_SKELETON_JOINTS`, `MAX_PALETTE_SIZE`) and mandated `data:image/` protocol for all imported assets to prevent external network requests.

## 2026-02-17 - [Kotlin Code Injection in Compose Export]
**Vulnerability:** The `generateComposeCode` function in `utils/codeGenerator.ts` embedded the user's prompt directly into a Kotlin string literal (`contentDescription`) without escaping. Malicious prompts containing `"` or `${}` could break syntax or inject arbitrary code.
**Learning:** Code generation templates that accept user input are injection vectors just like SQL or HTML. Sanitization must be context-aware (e.g., escaping `$` for Kotlin/Java strings).
**Prevention:** Always sanitize and escape user input before interpolating it into code templates. Added `tests/codeGenerator_security.test.ts` to enforce this.
## 2024-05-27 - [Object URL Memory Leak in Inspiration Image]\n**Vulnerability:** The `useForgeGenerator` hook created an Object URL via `URL.createObjectURL(file)` for the `inspiration` image but failed to call `URL.revokeObjectURL()` when the image changed or the component unmounted, leading to a memory leak and potential DoS via resource exhaustion.\n**Learning:** In React, hooks that generate references to external resources (like blob URLs) must clean them up.\n**Prevention:** Added a `useEffect` with a cleanup function in `useForgeGenerator` to explicitly call `URL.revokeObjectURL(inspiration.url)` if it's a blob URL, effectively tying the blob's lifecycle to the React state lifecycle.
