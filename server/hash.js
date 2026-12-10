// Usage: npm run hash -- "my password"
// Prints a value for ADMIN_PASSWORD_HASH (so the plain password never has to live in env vars).
import crypto from 'node:crypto'

const pw = process.argv[2]
if (!pw) {
  console.error('Usage: npm run hash -- "your password"')
  process.exit(1)
}
const salt = crypto.randomBytes(16)
const hash = crypto.scryptSync(pw, salt, 32)
console.log(`scrypt$${salt.toString('hex')}$${hash.toString('hex')}`)
