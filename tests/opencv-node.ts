import { createRequire } from 'node:module'

// Vitest loads modules with `await import()`, which never settles for OpenCV.js because the
// module object is thenable. Loading it with require and exporting only `default` avoids that.
export default createRequire(import.meta.url)('@techstark/opencv-js') as unknown
