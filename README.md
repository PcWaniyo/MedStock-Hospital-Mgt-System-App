# MedStock Mobile

This is the standalone Expo/React Native mobile app for MedStock. It has its
own PHP API, `hospitalinventorydb_mobile` database, accounts, roles,
permissions, and security state. The React/Vite website has separate copies.

## Run with Expo Go

1. Start Apache and MySQL in XAMPP, then import this folder's
   `hospitalinventorydb.sql` in phpMyAdmin. It creates the separate
   `hospitalinventorydb_mobile` database.
2. Create the first administrator in the `users` table. Generate a password
   hash locally with
   `C:\xampp\php\php.exe -r "echo password_hash('CHOOSE_A_UNIQUE_PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"`,
   then insert an `Admin` row using that hash. The schema does not create an
   account with a default password.
3. From this directory, run `npm install` once, then `npm run lan`.
4. Keep the phone and computer on the same Wi-Fi network. Open Expo Go and scan
   the QR code shown in the terminal. LAN mode also lets the app use the
   computer's detected private IPv4 address as the initial PHP API host.
   If Expo Go cannot reach Metro over the LAN, run `npm run phone` to use an
   Expo tunnel for the app bundle. The tunnel does not expose the PHP API.
   Do not press `i` to launch the iOS simulator on Windows; it requires macOS
   and Xcode. For a USB-connected Android device, use `npm run android`.
5. On the sign-in screen, check **PHP API URL**. If it is not already set to
   the computer's LAN address, use
   `http://<computer-LAN-IP>/HospitalInventoryManagementSystem/hospital-inventory-mobile/Hospital_Inventory_api/functions.php`.
   The phone and computer must be on a network that permits the phone to reach
   Apache (usually TCP port 80).

For a browser preview, run `npm run web`. It uses browser storage and defaults
to the API on the same computer (`localhost`). A browser on another device must
use an API address reachable from that device.

The address `http://10.0.2.2/HospitalInventoryManagementSystem/hospital-inventory-mobile/Hospital_Inventory_api/functions.php`
is the fallback for an Android emulator; `localhost` is the fallback for an
iOS simulator. A physical phone on the same Wi-Fi network uses the detected
computer LAN IPv4 address when Expo is started in LAN mode. If using the Expo
tunnel, set **PHP API URL** to an address reachable from the phone; the Expo
tunnel does not make the computer's LAN address reachable. For a phone on a
different network, the API needs its own reachable HTTPS address. Allow Apache
through the computer's firewall.
Do not expose XAMPP directly to the public internet.

The app stores its configured API address in device secure storage. It uses its
own server session cookie and CSRF token. Its database and private JSON state
are separate from the website's. The private state defaults to
`medstock-mobile-security` in the system temporary directory; set
`MEDSTOCK_MOBILE_SECURITY_DIR` to a protected writable directory for this app.
Previously saved API addresses pointing to the former shared API are updated
to the mobile API path automatically.

## Included features

- Sign-in and staff registration with the four supported roles.
- Role-filtered dashboard and module access.
- Role-aware pending-action counts, with registration approvals and daily
  sign-in times visible to administrators. The daily sign-in summary opens the
  complete sign-in and session-action history without a separate navigation tab.
- Item, inventory, supplier, purchase order, order item, equipment,
  maintenance, transaction, and item access-control workflows.
- Administrator registration approval, user/role administration, and the
  two-administrator limit.
- Account details and PHP API connection settings.
- Complete sign-in history with actions associated with each session, plus
  remote session revocation.
- Five-minute inactivity sign-out.

## Checks

- `npm run typecheck` checks the TypeScript source.
- `npx expo export --platform android` verifies the Android bundle.
