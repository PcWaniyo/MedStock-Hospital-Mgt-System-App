# MedStock Mobile - System Overview

## What the system is for

MedStock Mobile gives hospital staff a phone-based way to manage medical
supplies and equipment. It brings item details, stock levels, purchasing,
equipment maintenance, and user access into one app. The information shown
and actions available depend on the signed-in user's role and permissions.

## The parts of the system

- **Mobile app:** Built with Expo and React Native. It runs on Android and can
  also run as a browser preview. The app displays screens, collects user
  input, and sends requests to the server. Its API address is configurable in
  the app and saved on the device.
- **PHP API:** Runs on the computer or server hosting this app's `Hospital_Inventory_api`
  folder. It handles sign-in, checks permissions, validates requests, and
  performs database operations. The phone communicates with this API; it
  never connects directly to MySQL.
- **MySQL database:** The mobile app uses its own database,
  `hospitalinventorydb_mobile`, for accounts and operational records. The
  included SQL file creates the tables used by the app.
- **Private security state:** A separate local JSON store holds supporting
  information such as role permissions, requested registration roles,
  registration decisions, sign-in sessions, and audit activity.

## How a normal session works

1. The user opens the app and enters their username and password. The API
   checks the account and password hash in the mobile database.
2. After successful sign-in, the server creates a session. The app uses that
   session and a security token when it requests protected information or
   makes changes.
3. The app loads data the user's role is allowed to see. When the user adds or
   edits a record, the API checks the request and permissions before saving it
   to the database.
4. The server records sign-ins and important actions in its private security
   state. Sessions end after five minutes without activity; administrators
   can review session history and revoke active sessions.

The dashboard gives users a quick view of relevant work, such as stock levels,
pending orders, and equipment needing attention. Administrators also see
registration approvals and sign-in information.

## Work the app supports

- **Items and inventory:** Maintain item descriptions, categories, units,
  suppliers, reorder points, stock quantities, prices, expiry dates, and
  storage locations.
- **Purchasing:** Maintain suppliers, purchase orders, order status, and the
  items and quantities included in each order.
- **Equipment and maintenance:** Track equipment condition and location,
  scheduled maintenance, completed work, technicians, and costs.
- **Transactions:** Record stock-related activity such as purchases, usage,
  returns, and disposals. These records provide a history of inventory
  movements.
- **Accounts and access:** Staff may request a role when registering.
  Registrations stay pending until an administrator approves or rejects
  them. Administrators can manage users and permissions.
- **History:** Administrators can review sign-ins, session actions, and
  registration decisions.

## Roles, protection, and operating the app

The available staff roles are Inventory Manager, Procurement Officer,
Maintenance Officer, and Finance. Administrators have additional user and
permission controls. Permissions determine which areas can be viewed or
changed; Finance currently has read-only access to review-related areas.
There can be at most two administrator accounts.

Passwords are stored as hashes rather than readable text. The API checks
permissions on the server, and protected changes require a valid session and
security token. The private security-state directory must be writable by the
PHP process and included in protected backups, along with the MySQL database.

On a physical phone, the phone and server must be able to reach each other
over the network. Expo's tunnel can carry the app bundle, but it does not
expose the PHP API; the API still needs a reachable address. For production,
the API should be served over HTTPS.

## Relationship to MedStock Web

The mobile app is a separate installation with its own API copy,
`hospitalinventorydb_mobile` database, accounts, sessions, and security state.
MedStock Web has its own versions of these. Users, inventory, and activity do
not synchronize between the two systems; moving existing records requires an
intentional data migration.
