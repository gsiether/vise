# Troubleshooting /demo/record and 500 Errors

## Quick fix

1. **Close ALL terminal windows** (stop any running npm/Node)
2. **Double-click `start.bat`** — it will clean the cache and start fresh
3. Open **http://localhost:3000** (or the port shown)

---

## "Cannot find module" or 500 Internal Server Error

If `/demo/record` (or any page) shows "Something went wrong" or returns a 500 error:

### 1. Clean the build cache and restart

Use `start.bat` — it cleans `.next` and `node_modules\.cache` before starting.

Or manually: `npm run dev:clean`

### 2. Add project folder to antivirus exclusions

**Windows antivirus** (Windows Defender, Bitdefender, Norton, etc.) can lock files in `.next`, causing "Cannot find module" errors.

- **Windows Defender**: Settings → Virus & threat protection → Exclusions → Add `C:\Users\YourName\Desktop\TOP SECRET\saving-saving\benchmark`
- **Other antivirus**: Add the project folder to the exclusion/safe list

### 3. Path with spaces

The project is in `TOP SECRET` which contains a space. If issues persist, try:

- Moving the project to a path without spaces (e.g. `C:\Dev\vise-benchmark`)
- Closing other apps that might lock files (IDEs, file sync)

### 4. Full reset

```bash
# Delete cache
rm -rf .next node_modules/.cache   # or on Windows: rmdir /s /q .next
npm install
npm run dev
```

## Verify it works

1. Run: `npm run dev:clean`
2. Open: http://localhost:3000/demo/record
3. You should see the Vise demo with Alex Johnson's dashboard
