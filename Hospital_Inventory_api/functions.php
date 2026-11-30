<?php

function getItems($conn)
{
    $sql = "SELECT * FROM items ORDER BY ItemID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getItem($conn, $itemID)
{
    $sql = "SELECT * FROM items WHERE ItemID = :ItemID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ItemID" => $itemID
    ]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function addItem($conn, $data)
{
    $sql = "INSERT INTO items
            (ItemName, Description, Category, UnitOfMeasurement, ReorderPoint, SupplierID)
            VALUES
            (:ItemName, :Description, :Category, :UnitOfMeasurement, :ReorderPoint, :SupplierID)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ItemName" => $data["ItemName"],
        ":Description" => $data["Description"] ?? null,
        ":Category" => $data["Category"],
        ":UnitOfMeasurement" => $data["UnitOfMeasurement"],
        ":ReorderPoint" => $data["ReorderPoint"],
        ":SupplierID" => $data["SupplierID"] ?? null
    ]);

    return $conn->lastInsertId();
}

function updateItem($conn, $itemID, $data)
{
    $sql = "UPDATE items SET
            ItemName = :ItemName,
            Description = :Description,
            Category = :Category,
            UnitOfMeasurement = :UnitOfMeasurement,
            ReorderPoint = :ReorderPoint,
            SupplierID = :SupplierID
            WHERE ItemID = :ItemID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":ItemName" => $data["ItemName"],
        ":Description" => $data["Description"] ?? null,
        ":Category" => $data["Category"],
        ":UnitOfMeasurement" => $data["UnitOfMeasurement"],
        ":ReorderPoint" => $data["ReorderPoint"],
        ":SupplierID" => $data["SupplierID"] ?? null,
        ":ItemID" => $itemID
    ]);
}

function deleteItem($conn, $itemID)
{
    $sql = "DELETE FROM items WHERE ItemID = :ItemID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":ItemID" => $itemID
    ]);
}

function getSuppliers($conn)
{
    $sql = "SELECT * FROM suppliers ORDER BY SupplierID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getSupplier($conn, $supplierID)
{
    $sql = "SELECT * FROM suppliers
            WHERE SupplierID = :SupplierID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":SupplierID" => $supplierID
    ]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function addSupplier($conn, $data)
{
    $sql = "INSERT INTO suppliers
            (SupplierName, ContactInformation)
            VALUES
            (:SupplierName, :ContactInformation)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":SupplierName" => $data["SupplierName"],
        ":ContactInformation" => $data["ContactInformation"] ?? null
    ]);

    return $conn->lastInsertId();
}

function updateSupplier($conn, $supplierID, $data)
{
    $sql = "UPDATE suppliers SET
            SupplierName = :SupplierName,
            ContactInformation = :ContactInformation
            WHERE SupplierID = :SupplierID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":SupplierName" => $data["SupplierName"],
        ":ContactInformation" => $data["ContactInformation"] ?? null,
        ":SupplierID" => $supplierID
    ]);
}

function deleteSupplier($conn, $supplierID)
{
    $sql = "DELETE FROM suppliers
            WHERE SupplierID = :SupplierID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":SupplierID" => $supplierID
    ]);
}

function getInventory($conn)
{
    $sql = "SELECT inventory.*, items.ItemName
            FROM inventory
            LEFT JOIN items ON items.ItemID = inventory.ItemID
            ORDER BY inventory.InventoryID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getItemInventory($conn, $itemID)
{
    $sql = "SELECT * FROM inventory
            WHERE ItemID = :ItemID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ItemID" => $itemID
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function addInventory($conn, $data)
{
    $sql = "INSERT INTO inventory
            (ItemID, QuantityInStock, PurchasePrice, ExpiryDate, Location)
            VALUES
            (:ItemID, :QuantityInStock, :PurchasePrice, :ExpiryDate, :Location)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ItemID" => $data["ItemID"],
        ":QuantityInStock" => $data["QuantityInStock"],
        ":PurchasePrice" => $data["PurchasePrice"] ?? null,
        ":ExpiryDate" => $data["ExpiryDate"] ?? null,
        ":Location" => $data["Location"] ?? null
    ]);

    return $conn->lastInsertId();
}

function updateInventory($conn, $inventoryID, $data)
{
    $sql = "UPDATE inventory SET
            ItemID = :ItemID,
            QuantityInStock = :QuantityInStock,
            PurchasePrice = :PurchasePrice,
            ExpiryDate = :ExpiryDate,
            Location = :Location
            WHERE InventoryID = :InventoryID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":ItemID" => $data["ItemID"],
        ":QuantityInStock" => $data["QuantityInStock"],
        ":PurchasePrice" => $data["PurchasePrice"] ?? null,
        ":ExpiryDate" => $data["ExpiryDate"] ?? null,
        ":Location" => $data["Location"] ?? null,
        ":InventoryID" => $inventoryID
    ]);
}

function deleteInventory($conn, $inventoryID)
{
    $sql = "DELETE FROM inventory
            WHERE InventoryID = :InventoryID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":InventoryID" => $inventoryID
    ]);
}

function getTransactions($conn)
{
    $sql = "SELECT * FROM transactions
            ORDER BY TransactionDate DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getItemTransactions($conn, $itemID)
{
    $sql = "SELECT * FROM transactions
            WHERE ItemID = :ItemID
            ORDER BY TransactionDate DESC";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":ItemID" => $itemID
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function addTransaction($conn, $data, $actor = null)
{
    $itemID = $data["ItemID"];
    $transactionType = $data["TransactionType"];
    $quantity = (int)$data["Quantity"];

    if ($quantity <= 0) {
        throw new Exception("Quantity must be greater than zero");
    }

    $validTypes = [
        "Purchase",
        "Usage",
        "Return",
        "Disposal"
    ];

    if (!in_array($transactionType, $validTypes)) {
        throw new Exception("Invalid transaction type");
    }

    $conn->beginTransaction();

    try {

        $sql = "SELECT InventoryID, QuantityInStock
                FROM inventory
                WHERE ItemID = :ItemID
                FOR UPDATE";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            ":ItemID" => $itemID
        ]);

        $inventory = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$inventory) {
            throw new Exception(
                "No inventory record exists for this item"
            );
        }

        $currentStock = (int)$inventory["QuantityInStock"];

        if (
            $transactionType === "Purchase" ||
            $transactionType === "Return"
        ) {

            $newStock = $currentStock + $quantity;

        }

        else {

            $newStock = $currentStock - $quantity;

        }

        if ($newStock < 0) {
            throw new Exception("Insufficient stock");
        }

        $sql = "INSERT INTO transactions
                (ItemID, TransactionDate, TransactionType, Quantity, Remarks)
                VALUES
                (:ItemID, NOW(), :TransactionType, :Quantity, :Remarks)";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            ":ItemID" => $itemID,
            ":TransactionType" => $transactionType,
            ":Quantity" => $quantity,
            ":Remarks" => $data["Remarks"] ?? null
        ]);

        $sql = "UPDATE inventory
                SET QuantityInStock = :QuantityInStock
                WHERE InventoryID = :InventoryID";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            ":QuantityInStock" => $newStock,
            ":InventoryID" => $inventory["InventoryID"]
        ]);

        $transactionID = $conn->lastInsertId();
        if ($actor) {
            writeAuditEvent(
                $conn,
                $actor["UserID"],
                $actor["Username"],
                "transaction_recorded",
                "transactions",
                $transactionID,
                [
                    "ItemID" => $itemID,
                    "TransactionType" => $transactionType,
                    "Quantity" => $quantity
                ]
            );
        }

        $conn->commit();

        return [
            "TransactionID" => $transactionID,
            "PreviousStock" => $currentStock,
            "NewStock" => $newStock
        ];

    } catch (Exception $e) {

        $conn->rollBack();

        throw $e;
    }
}

function getOrders($conn)
{
    $sql = "SELECT * FROM orders
            ORDER BY OrderDate DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getOrder($conn, $orderID)
{
    $sql = "SELECT * FROM orders
            WHERE OrderID = :OrderID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":OrderID" => $orderID
    ]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function addOrder($conn, $data)
{
    $sql = "INSERT INTO orders
            (SupplierID, OrderDate, ExpectedDeliveryDate, Status)
            VALUES
            (:SupplierID, :OrderDate, :ExpectedDeliveryDate, :Status)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":SupplierID" => $data["SupplierID"],
        ":OrderDate" => $data["OrderDate"],
        ":ExpectedDeliveryDate" =>
            $data["ExpectedDeliveryDate"] ?? null,
        ":Status" =>
            $data["Status"] ?? "Pending"
    ]);

    return $conn->lastInsertId();
}

function updateOrder($conn, $orderID, $data)
{
    $sql = "UPDATE orders SET
            SupplierID = :SupplierID,
            OrderDate = :OrderDate,
            ExpectedDeliveryDate = :ExpectedDeliveryDate,
            Status = :Status
            WHERE OrderID = :OrderID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":SupplierID" => $data["SupplierID"],
        ":OrderDate" => $data["OrderDate"],
        ":ExpectedDeliveryDate" =>
            $data["ExpectedDeliveryDate"] ?? null,
        ":Status" =>
            $data["Status"] ?? "Pending",
        ":OrderID" => $orderID
    ]);
}

function deleteOrder($conn, $orderID)
{
    $sql = "DELETE FROM orders
            WHERE OrderID = :OrderID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":OrderID" => $orderID
    ]);
}

function getOrderItems($conn)
{
    $sql = "SELECT orderitems.*, items.ItemName
            FROM orderitems
            LEFT JOIN items ON items.ItemID = orderitems.ItemID
            ORDER BY orderitems.OrderItemID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getOrderItemsByOrder($conn, $orderID)
{
    $sql = "SELECT * FROM orderitems
            WHERE OrderID = :OrderID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":OrderID" => $orderID
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function addOrderItem($conn, $data)
{
    $sql = "INSERT INTO orderitems
            (OrderID, ItemID, QuantityOrdered, UnitPrice)
            VALUES
            (:OrderID, :ItemID, :QuantityOrdered, :UnitPrice)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":OrderID" => $data["OrderID"],
        ":ItemID" => $data["ItemID"],
        ":QuantityOrdered" => $data["QuantityOrdered"],
        ":UnitPrice" => $data["UnitPrice"]
    ]);

    return $conn->lastInsertId();
}

function updateOrderItem($conn, $orderItemID, $data)
{
    $sql = "UPDATE orderitems SET
            OrderID = :OrderID,
            ItemID = :ItemID,
            QuantityOrdered = :QuantityOrdered,
            UnitPrice = :UnitPrice
            WHERE OrderItemID = :OrderItemID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":OrderID" => $data["OrderID"],
        ":ItemID" => $data["ItemID"],
        ":QuantityOrdered" => $data["QuantityOrdered"],
        ":UnitPrice" => $data["UnitPrice"],
        ":OrderItemID" => $orderItemID
    ]);
}

function deleteOrderItem($conn, $orderItemID)
{
    $sql = "DELETE FROM orderitems
            WHERE OrderItemID = :OrderItemID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":OrderItemID" => $orderItemID
    ]);
}

function getEquipment($conn)
{
    $sql = "SELECT * FROM equipment
            ORDER BY EquipmentID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getOneEquipment($conn, $equipmentID)
{
    $sql = "SELECT * FROM equipment
            WHERE EquipmentID = :EquipmentID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":EquipmentID" => $equipmentID
    ]);

    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function addEquipment($conn, $data)
{
    $sql = "INSERT INTO equipment
            (EquipmentName, Description, EquipmentCondition,
             Location, MaintenanceSchedule)
            VALUES
            (:EquipmentName, :Description, :EquipmentCondition,
             :Location, :MaintenanceSchedule)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":EquipmentName" => $data["EquipmentName"],
        ":Description" => $data["Description"] ?? null,
        ":EquipmentCondition" => $data["EquipmentCondition"] ?? null,
        ":Location" => $data["Location"] ?? null,
        ":MaintenanceSchedule" =>
            $data["MaintenanceSchedule"] ?? null
    ]);

    return $conn->lastInsertId();
}

function updateEquipment($conn, $equipmentID, $data)
{
    $sql = "UPDATE equipment SET
            EquipmentName = :EquipmentName,
            Description = :Description,
            EquipmentCondition = :EquipmentCondition,
            Location = :Location,
            MaintenanceSchedule = :MaintenanceSchedule
            WHERE EquipmentID = :EquipmentID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":EquipmentName" => $data["EquipmentName"],
        ":Description" => $data["Description"] ?? null,
        ":EquipmentCondition" => $data["EquipmentCondition"] ?? null,
        ":Location" => $data["Location"] ?? null,
        ":MaintenanceSchedule" =>
            $data["MaintenanceSchedule"] ?? null,
        ":EquipmentID" => $equipmentID
    ]);
}

function deleteEquipment($conn, $equipmentID)
{
    $sql = "DELETE FROM equipment
            WHERE EquipmentID = :EquipmentID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":EquipmentID" => $equipmentID
    ]);
}

function getMaintenance($conn)
{
    $sql = "SELECT equipmentmaintenance.*, equipment.EquipmentName
            FROM equipmentmaintenance
            LEFT JOIN equipment
                ON equipment.EquipmentID = equipmentmaintenance.EquipmentID
            ORDER BY equipmentmaintenance.MaintenanceDate DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getEquipmentMaintenance($conn, $equipmentID)
{
    $sql = "SELECT * FROM equipmentmaintenance
            WHERE EquipmentID = :EquipmentID
            ORDER BY MaintenanceDate DESC";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":EquipmentID" => $equipmentID
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function addMaintenance($conn, $data)
{
    $sql = "INSERT INTO equipmentmaintenance
            (EquipmentID, MaintenanceDate, Description,
             Cost, Technician)
            VALUES
            (:EquipmentID, :MaintenanceDate, :Description,
             :Cost, :Technician)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":EquipmentID" => $data["EquipmentID"],
        ":MaintenanceDate" => $data["MaintenanceDate"],
        ":Description" => $data["Description"] ?? null,
        ":Cost" => $data["Cost"] ?? null,
        ":Technician" => $data["Technician"] ?? null
    ]);

    return $conn->lastInsertId();
}

function updateMaintenance($conn, $maintenanceID, $data)
{
    $sql = "UPDATE equipmentmaintenance SET
            EquipmentID = :EquipmentID,
            MaintenanceDate = :MaintenanceDate,
            Description = :Description,
            Cost = :Cost,
            Technician = :Technician
            WHERE MaintenanceID = :MaintenanceID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":EquipmentID" => $data["EquipmentID"],
        ":MaintenanceDate" => $data["MaintenanceDate"],
        ":Description" => $data["Description"] ?? null,
        ":Cost" => $data["Cost"] ?? null,
        ":Technician" => $data["Technician"] ?? null,
        ":MaintenanceID" => $maintenanceID
    ]);
}

function deleteMaintenance($conn, $maintenanceID)
{
    $sql = "DELETE FROM equipmentmaintenance
            WHERE MaintenanceID = :MaintenanceID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":MaintenanceID" => $maintenanceID
    ]);
}

function normalizeMedStockRole($role)
{
    if (!is_string($role)) {
        return $role;
    }

    foreach (["Admin", "Staff", "Pending"] as $knownRole) {
        if (strcasecmp($role, $knownRole) === 0) {
            return $knownRole;
        }
    }

    return $role;
}

function getUsers($conn)
{
    $sql = "SELECT UserID, Username, Role
            FROM users
            WHERE Role <> 'Pending'
            ORDER BY UserID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($users as &$user) {
        $user["Role"] = normalizeMedStockRole($user["Role"]);
    }
    unset($user);
    return $users;
}

function getUser($conn, $userID)
{
    $sql = "SELECT UserID, Username, Role
            FROM users
            WHERE UserID = :UserID AND Role <> 'Pending'";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":UserID" => $userID
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($user) {
        $user["Role"] = normalizeMedStockRole($user["Role"]);
    }
    return $user;
}

function addUser($conn, $data)
{
    $passwordHash = password_hash(
        $data["Password"],
        PASSWORD_DEFAULT
    );

    $sql = "INSERT INTO users
            (Username, PasswordHash, Role)
            VALUES
            (:Username, :PasswordHash, :Role)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":Username" => $data["Username"],
        ":PasswordHash" => $passwordHash,
        ":Role" => $data["Role"]
    ]);

    return $conn->lastInsertId();
}

function updateUser($conn, $userID, $data)
{
    if (!empty($data["Password"])) {

        $passwordHash = password_hash(
            $data["Password"],
            PASSWORD_DEFAULT
        );

        $sql = "UPDATE users SET
                Username = :Username,
                PasswordHash = :PasswordHash,
                Role = :Role
                WHERE UserID = :UserID";

        $stmt = $conn->prepare($sql);

        return $stmt->execute([
            ":Username" => $data["Username"],
            ":PasswordHash" => $passwordHash,
            ":Role" => $data["Role"],
            ":UserID" => $userID
        ]);

    } else {

        $sql = "UPDATE users SET
                Username = :Username,
                Role = :Role
                WHERE UserID = :UserID";

        $stmt = $conn->prepare($sql);

        return $stmt->execute([
            ":Username" => $data["Username"],
            ":Role" => $data["Role"],
            ":UserID" => $userID
        ]);
    }
}

function deleteUser($conn, $userID)
{
    $sql = "DELETE FROM users
            WHERE UserID = :UserID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":UserID" => $userID
    ]);
}

function loginUser($conn, $username, $password)
{
    $sql = "SELECT UserID, Username, PasswordHash, Role
            FROM users
            WHERE Username = :Username";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":Username" => $username
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        return false;
    }

    $user["Role"] = normalizeMedStockRole($user["Role"]);
    if (!password_verify($password, $user["PasswordHash"]) ||
        $user["Role"] === "Pending") {
        return false;
    }

    unset($user["PasswordHash"]);

    return $user;
}

function getAccessControl($conn)
{
    $sql = "SELECT * FROM accesscontrol
            ORDER BY AccessControlID DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getUserAccess($conn, $userID)
{
    $sql = "SELECT * FROM accesscontrol
            WHERE UserID = :UserID";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":UserID" => $userID
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function addAccessControl($conn, $data)
{
    $sql = "INSERT INTO accesscontrol
            (UserID, ItemID, AccessLevel)
            VALUES
            (:UserID, :ItemID, :AccessLevel)";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":UserID" => $data["UserID"],
        ":ItemID" => $data["ItemID"] ?? null,
        ":AccessLevel" => $data["AccessLevel"]
    ]);

    return $conn->lastInsertId();
}

function updateAccessControl(
    $conn,
    $accessControlID,
    $data
) {
    $sql = "UPDATE accesscontrol SET
            UserID = :UserID,
            ItemID = :ItemID,
            AccessLevel = :AccessLevel
            WHERE AccessControlID = :AccessControlID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":UserID" => $data["UserID"],
        ":ItemID" => $data["ItemID"] ?? null,
        ":AccessLevel" => $data["AccessLevel"],
        ":AccessControlID" => $accessControlID
    ]);
}

function deleteAccessControl(
    $conn,
    $accessControlID
) {
    $sql = "DELETE FROM accesscontrol
            WHERE AccessControlID = :AccessControlID";

    $stmt = $conn->prepare($sql);

    return $stmt->execute([
        ":AccessControlID" => $accessControlID
    ]);
}

function getRequestData()
{
    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    return $data ?? [];
}

function sendResponse($data, $statusCode = 200)
{
    http_response_code($statusCode);

    header("Content-Type: application/json");

    echo json_encode($data);

    exit;
}

function requiredFields($data, $fields)
{
    foreach ($fields as $field) {

        if (
            !isset($data[$field]) ||
            $data[$field] === ""
        ) {

            return false;
        }
    }

    return true;
}

function isValidMedStockDate($value)
{
    if (!is_string($value) ||
        !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $parts)) {
        return false;
    }

    return checkdate((int)$parts[2], (int)$parts[3], (int)$parts[1]);
}

function validateForwardDate($value, $minimumDate, $field)
{
    if ($value === null || $value === "") {
        return;
    }
    if (!isValidMedStockDate($value)) {
        sendResponse(["error" => "$field must be a valid calendar date."], 400);
    }
    if ($value < $minimumDate) {
        sendResponse(["error" => "$field cannot be earlier than $minimumDate."], 400);
    }
}

function getSecurityModules()
{
    return [
        "Items",
        "Inventory",
        "Transactions",
        "Orders",
        "Order Items",
        "Suppliers",
        "Equipment",
        "Maintenance",
        "Access Control"
    ];
}

function acquireAdminAccountLock($conn)
{
    $result = $conn->query(
        "SELECT GET_LOCK('medstock_mobile_admin_account_limit', 5)"
    );
    return (int)$result->fetchColumn() === 1;
}

function releaseAdminAccountLock($conn)
{
    $conn->query("SELECT RELEASE_LOCK('medstock_mobile_admin_account_limit')");
}

function medStockSecurityDirectory()
{
    $configured = getenv("MEDSTOCK_MOBILE_SECURITY_DIR");
    return $configured !== false && $configured !== ""
        ? $configured
        : sys_get_temp_dir() . DIRECTORY_SEPARATOR . "medstock-mobile-security";
}

function medStockWithSecurityState($callback, $write = false)
{
    $directory = medStockSecurityDirectory();
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException("Unable to create the private security-data directory.");
    }

    $lock = fopen($directory . DIRECTORY_SEPARATOR . "state.lock", "c");
    if ($lock === false) {
        throw new RuntimeException("Unable to open the private security-data lock.");
    }
    if (!flock($lock, $write ? LOCK_EX : LOCK_SH)) {
        fclose($lock);
        throw new RuntimeException("Unable to lock private security data.");
    }

    try {
        $path = $directory . DIRECTORY_SEPARATOR . "state.json";
        $state = [
            "permissions" => [],
            "registrationDates" => [],
            "registrationRoles" => [],
            "sessions" => [],
            "audit" => [],
            "approvals" => [],
            "nextAuditID" => 1
        ];
        if (is_file($path)) {
            $contents = file_get_contents($path);
            $decoded = $contents === false ? null : json_decode($contents, true);
            if (!is_array($decoded)) {
                throw new RuntimeException("Private security data is unreadable or invalid.");
            }
            $state = array_merge($state, $decoded);
        }

        $result = $callback($state);
        if ($write) {
            $contents = json_encode($state, JSON_UNESCAPED_SLASHES);
            if ($contents === false) {
                throw new RuntimeException("Private security data could not be encoded.");
            }
            $stateFile = fopen($path, "c+b");
            if ($stateFile === false) {
                throw new RuntimeException("Unable to write private security data.");
            }
            try {
                if (!ftruncate($stateFile, 0) || rewind($stateFile) === false ||
                    fwrite($stateFile, $contents) !== strlen($contents) ||
                    !fflush($stateFile)) {
                    throw new RuntimeException("Private security data could not be saved.");
                }
            } finally {
                fclose($stateFile);
            }
        }

        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function medStockAppendAudit(
    &$state,
    $userID,
    $username,
    $eventType,
    $resourceName = null,
    $recordID = null,
    $details = null,
    $sessionHashOverride = null
) {
    $sessionHash = $sessionHashOverride;
    if (
        $sessionHash === null &&
        $userID !== null &&
        session_status() === PHP_SESSION_ACTIVE &&
        isset($_SESSION["UserID"]) &&
        (int)$_SESSION["UserID"] === (int)$userID
    ) {
        $sessionHash = hash("sha256", session_id());
    }
    $state["audit"][] = [
        "AuditID" => (int)$state["nextAuditID"]++,
        "UserID" => $userID === null ? null : (int)$userID,
        "ActorUsername" => $username ?: "Unknown",
        "SessionHash" => $sessionHash,
        "EventType" => $eventType,
        "ResourceName" => $resourceName,
        "RecordID" => $recordID === null ? null : (string)$recordID,
        "Details" => $details === null
            ? null
            : json_encode($details, JSON_UNESCAPED_SLASHES),
        "IpAddress" => $_SERVER["REMOTE_ADDR"] ?? null,
        "OccurredAt" => gmdate("Y-m-d H:i:s")
    ];
}

function startMedStockSession()
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set("session.use_strict_mode", "1");
    ini_set("session.use_only_cookies", "1");
    session_name("MEDSTOCKMOBILESESSID");
    session_set_cookie_params([
        "lifetime" => 0,
        "path" => "/",
        "secure" => !empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off",
        "httponly" => true,
        "samesite" => "Lax"
    ]);
    session_start();
}

function destroyMedStockSession()
{
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), "", [
            "expires" => time() - 42000,
            "path" => $params["path"],
            "domain" => $params["domain"],
            "secure" => $params["secure"],
            "httponly" => $params["httponly"],
            "samesite" => $params["samesite"] ?? "Lax"
        ]);
    }
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_destroy();
    }
}

function currentMedStockUser()
{
    if (!isset($_SESSION["UserID"], $_SESSION["Username"], $_SESSION["Role"])) {
        return null;
    }
    return [
        "UserID" => (int)$_SESSION["UserID"],
        "Username" => $_SESSION["Username"],
        "Role" => $_SESSION["Role"]
    ];
}

function endMedStockSession($conn, $sessionHash, $reason)
{
    return medStockWithSecurityState(function (&$state) use ($sessionHash, $reason) {
        foreach ($state["sessions"] as &$session) {
            if (!hash_equals($session["SessionHash"], $sessionHash) ||
                $session["LogoutAt"] !== null) {
                continue;
            }
            $logoutEpoch = $reason === "idle"
                ? (int)$session["LastActivityEpoch"] + 300
                : time();
            $session["LogoutEpoch"] = $logoutEpoch;
            $session["LogoutAt"] = gmdate("Y-m-d H:i:s", $logoutEpoch);
            $session["LogoutReason"] = $reason;
            medStockAppendAudit(
                $state,
                $session["UserID"],
                $session["Username"],
                $reason === "idle" ? "session_idle_logout" : "session_logout",
                "sessions",
                $sessionHash,
                ["reason" => $reason],
                $sessionHash
            );
            unset($session);
            return true;
        }
        unset($session);
        return false;
    }, true);
}

function createMedStockSession($conn, $user, $eventName)
{
    $user["Role"] = normalizeMedStockRole($user["Role"] ?? "");
    startMedStockSession();
    session_regenerate_id(true);
    $_SESSION = [
        "UserID" => (int)$user["UserID"],
        "Username" => $user["Username"],
        "Role" => $user["Role"],
        "CsrfToken" => bin2hex(random_bytes(32))
    ];

    $epoch = time();
    $sessionHash = hash("sha256", session_id());
    medStockWithSecurityState(function (&$state) use ($sessionHash, $user, $epoch, $eventName) {
        $state["sessions"][] = [
            "SessionHash" => $sessionHash,
            "UserID" => (int)$user["UserID"],
            "Username" => $user["Username"],
            "LoginAt" => gmdate("Y-m-d H:i:s", $epoch),
            "LoginEpoch" => $epoch,
            "LastActivityAt" => gmdate("Y-m-d H:i:s", $epoch),
            "LastActivityEpoch" => $epoch,
            "LogoutAt" => null,
            "LogoutEpoch" => null,
            "LogoutReason" => null,
            "IpAddress" => $_SERVER["REMOTE_ADDR"] ?? null,
            "UserAgent" => substr($_SERVER["HTTP_USER_AGENT"] ?? "", 0, 255)
        ];
        medStockAppendAudit(
            $state,
            $user["UserID"],
            $user["Username"],
            $eventName,
            "sessions",
            $sessionHash,
            ["role" => $user["Role"]]
        );
    }, true);

    return [
        "user" => [
            "UserID" => (int)$user["UserID"],
            "Username" => $user["Username"],
            "Role" => $user["Role"]
        ],
        "permissions" => $user["Role"] === "Admin"
            ? []
            : getUserPermissions($conn, $user["UserID"]),
        "csrfToken" => $_SESSION["CsrfToken"],
        "idleTimeoutSeconds" => 300
    ];
}

function requireMedStockAuthentication($conn, $verifyCsrf = false)
{
    startMedStockSession();
    $user = currentMedStockUser();
    if (!$user) {
        sendResponse(["error" => "Authentication required"], 401);
    }

    $sessionHash = hash("sha256", session_id());
    $session = medStockWithSecurityState(function (&$state) use ($sessionHash) {
        foreach ($state["sessions"] as $row) {
            if (hash_equals($row["SessionHash"], $sessionHash)) {
                return $row;
            }
        }
        return null;
    });
    if (!$session || $session["LogoutAt"] !== null) {
        destroyMedStockSession();
        sendResponse(["error" => "Your session has ended. Please sign in again."], 401);
    }

    if ((int)$session["LastActivityEpoch"] <= time() - 300) {
        endMedStockSession($conn, $sessionHash, "idle");
        destroyMedStockSession();
        sendResponse(["error" => "You were signed out after five minutes of inactivity."], 401);
    }

    $userQuery = $conn->prepare(
        "SELECT UserID, Username, Role FROM users WHERE UserID = :UserID"
    );
    $userQuery->execute([":UserID" => $user["UserID"]]);
    $currentUser = $userQuery->fetch(PDO::FETCH_ASSOC);
    if ($currentUser) {
        $currentUser["Role"] = normalizeMedStockRole($currentUser["Role"]);
    }
    if (!$currentUser || $currentUser["Role"] === "Pending") {
        endMedStockSession($conn, $sessionHash, "revoked");
        destroyMedStockSession();
        sendResponse(["error" => "This account is no longer available."], 401);
    }

    if ($verifyCsrf) {
        $providedToken = $_SERVER["HTTP_X_CSRF_TOKEN"] ?? "";
        if (!isset($_SESSION["CsrfToken"]) ||
            !hash_equals($_SESSION["CsrfToken"], $providedToken)) {
            sendResponse(["error" => "Invalid request security token"], 403);
        }
    }

    $_SESSION["Username"] = $currentUser["Username"];
    $_SESSION["Role"] = $currentUser["Role"];
    medStockWithSecurityState(function (&$state) use ($sessionHash) {
        foreach ($state["sessions"] as &$row) {
            if (hash_equals($row["SessionHash"], $sessionHash) &&
                $row["LogoutAt"] === null) {
                $row["LastActivityEpoch"] = time();
                $row["LastActivityAt"] = gmdate("Y-m-d H:i:s");
                break;
            }
        }
        unset($row);
    }, true);

    return [
        "UserID" => (int)$currentUser["UserID"],
        "Username" => $currentUser["Username"],
        "Role" => $currentUser["Role"]
    ];
}

function requireMedStockPermission($conn, $user, $moduleName, $action)
{
    if (!userCanAccess($conn, $user, $moduleName, $action)) {
        sendResponse(["error" => "This action is not available."], 403);
    }
}

function requireMedStockAdmin($user)
{
    if (normalizeMedStockRole($user["Role"] ?? "") !== "Admin") {
        sendResponse(["error" => "Administrator access is required."], 403);
    }
}

function getMedStockStaffRoles()
{
    return [
        "Inventory Manager",
        "Procurement Officer",
        "Maintenance Officer",
        "Finance"
    ];
}

function getMedStockRolePermissions($role)
{
    $noAccess = [
        "CanView" => false,
        "CanCreate" => false,
        "CanEdit" => false,
        "CanDelete" => false
    ];
    $permissions = array_fill_keys(getSecurityModules(), $noAccess);
    $roleModules = [
        "Inventory Manager" => [
            "Items" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Inventory" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Transactions" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Suppliers" => ["CanView"]
        ],
        "Procurement Officer" => [
            "Items" => ["CanView"],
            "Suppliers" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Orders" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Order Items" => ["CanView", "CanCreate", "CanEdit", "CanDelete"]
        ],
        "Maintenance Officer" => [
            "Equipment" => ["CanView", "CanCreate", "CanEdit", "CanDelete"],
            "Maintenance" => ["CanView", "CanCreate", "CanEdit", "CanDelete"]
        ],
        "Finance" => [
            "Order Items" => ["CanView", "CanEdit"],
            "Inventory" => ["CanView", "CanEdit"],
            "Maintenance" => ["CanView", "CanEdit"]
        ]
    ];
    if (!isset($roleModules[$role])) {
        return $permissions;
    }
    foreach ($roleModules[$role] as $moduleName => $actions) {
        foreach ($actions as $action) {
            $permissions[$moduleName][$action] = true;
        }
    }
    return $permissions;
}

function getUserPermissions($conn, $userID)
{
    $roleQuery = $conn->prepare("SELECT Role FROM users WHERE UserID = :UserID");
    $roleQuery->execute([":UserID" => $userID]);
    $role = normalizeMedStockRole($roleQuery->fetchColumn());
    $rolePermissions = getMedStockRolePermissions($role);

    return medStockWithSecurityState(function (&$state) use ($userID, $role, $rolePermissions) {
        $permissions = [];
        foreach (getSecurityModules() as $moduleName) {
            $saved = $state["permissions"][$userID][$moduleName] ?? [];
            $permissions[$moduleName] = $role === "Staff"
                ? array_merge($rolePermissions[$moduleName], is_array($saved) ? $saved : [])
                : $rolePermissions[$moduleName];
        }
        return $permissions;
    });
}

function saveUserPermissions($conn, $userID, $permissions)
{
    if (!is_array($permissions)) {
        throw new InvalidArgumentException("Permissions must be an object");
    }

    $modules = getSecurityModules();
    $normalized = [];
    foreach ($permissions as $moduleName => $grant) {
        if (!in_array($moduleName, $modules, true) || !is_array($grant)) {
            throw new InvalidArgumentException("Invalid module permission");
        }

        $values = [];
        foreach (["CanView", "CanCreate", "CanEdit", "CanDelete"] as $field) {
            $value = $grant[$field] ?? false;
            if (!is_bool($value) && $value !== 0 && $value !== 1) {
                throw new InvalidArgumentException("Invalid permission value");
            }
            $values[$field] = $value ? 1 : 0;
        }

        if (($values["CanCreate"] || $values["CanEdit"] || $values["CanDelete"]) &&
            !$values["CanView"]) {
            throw new InvalidArgumentException(
                "View permission is required for other module permissions"
            );
        }

        $normalized[$moduleName] = array_map("boolval", $values);
    }

    medStockWithSecurityState(function (&$state) use ($userID, $normalized) {
        $state["permissions"][$userID] = $normalized;
    }, true);
}

function userCanAccess($conn, $user, $moduleName, $action)
{
    if (normalizeMedStockRole($user["Role"] ?? "") === "Admin") {
        return true;
    }

    $columns = [
        "view" => "CanView",
        "create" => "CanCreate",
        "edit" => "CanEdit",
        "delete" => "CanDelete"
    ];
    if (!isset($columns[$action]) ||
        !in_array($moduleName, getSecurityModules(), true)) {
        return false;
    }

    $permissions = getUserPermissions($conn, $user["UserID"]);
    return !empty($permissions[$moduleName][$columns[$action]]);
}

function writeAuditEvent(
    $conn,
    $userID,
    $username,
    $eventType,
    $resourceName = null,
    $recordID = null,
    $details = null
) {
    medStockWithSecurityState(function (&$state) use (
        $userID,
        $username,
        $eventType,
        $resourceName,
        $recordID,
        $details
    ) {
        medStockAppendAudit(
            $state,
            $userID,
            $username,
            $eventType,
            $resourceName,
            $recordID,
            $details
        );
    }, true);
}

function setRegistrationDate($userID, $requestedRole)
{
    medStockWithSecurityState(function (&$state) use ($userID, $requestedRole) {
        $state["registrationDates"][$userID] = gmdate("Y-m-d H:i:s");
        $state["registrationRoles"][$userID] = $requestedRole;
    }, true);
}

function removeRegistrationDate($userID)
{
    medStockWithSecurityState(function (&$state) use ($userID) {
        unset($state["registrationDates"][$userID]);
        unset($state["registrationRoles"][$userID]);
        unset($state["permissions"][$userID]);
    }, true);
}

function getRegistrationRole($userID)
{
    return medStockWithSecurityState(function (&$state) use ($userID) {
        return $state["registrationRoles"][$userID] ?? null;
    });
}

function getPendingRegistrations($conn)
{
    $users = $conn->query(
        "SELECT UserID, Username FROM users WHERE Role = 'Pending' ORDER BY UserID ASC LIMIT 500"
    )->fetchAll(PDO::FETCH_ASSOC);
    $registrationData = medStockWithSecurityState(function (&$state) {
        return [
            "dates" => $state["registrationDates"],
            "roles" => $state["registrationRoles"]
        ];
    });
    foreach ($users as &$user) {
        $user["RegisteredAt"] = $registrationData["dates"][$user["UserID"]] ?? null;
        $user["RequestedRole"] = $registrationData["roles"][$user["UserID"]] ?? "Staff";
    }
    unset($user);
    return $users;
}

function getMedStockSessions($currentHash)
{
    medStockWithSecurityState(function (&$state) {
        $now = time();
        foreach ($state["sessions"] as &$session) {
            if ($session["LogoutAt"] === null &&
                (int)$session["LastActivityEpoch"] <= $now - 300) {
                $logoutEpoch = (int)$session["LastActivityEpoch"] + 300;
                $session["LogoutEpoch"] = $logoutEpoch;
                $session["LogoutAt"] = gmdate("Y-m-d H:i:s", $logoutEpoch);
                $session["LogoutReason"] = "idle";
                medStockAppendAudit(
                    $state,
                    $session["UserID"],
                    $session["Username"],
                    "session_idle_logout",
                    "sessions",
                    $session["SessionHash"],
                    ["reason" => "idle"],
                    $session["SessionHash"]
                );
            }
        }
        unset($session);
    }, true);

    return medStockWithSecurityState(function (&$state) use ($currentHash) {
        $sessions = array_reverse($state["sessions"]);
        foreach ($sessions as &$session) {
            $session["DurationSeconds"] = max(
                0,
                (int)($session["LogoutEpoch"] ?? time()) - (int)$session["LoginEpoch"]
            );
            $session["IsCurrent"] = hash_equals($currentHash, $session["SessionHash"]);
            unset($session["LoginEpoch"], $session["LastActivityEpoch"], $session["LogoutEpoch"]);
        }
        unset($session);
        return $sessions;
    });
}

function getMedStockAuditEvents()
{
    return medStockWithSecurityState(function (&$state) {
        return array_reverse($state["audit"]);
    });
}

function setMedStockRecordApproval($resourceName, $recordID, $status, $actor)
{
    return medStockWithSecurityState(function (&$state) use ($resourceName, $recordID, $status, $actor) {
        if (!isset($state["approvals"]) || !is_array($state["approvals"])) {
            $state["approvals"] = [];
        }
        $key = $resourceName . ":" . $recordID;
        $state["approvals"][$key] = [
            "Resource" => $resourceName,
            "RecordID" => (int)$recordID,
            "Status" => $status,
            "ApprovedBy" => $actor["Username"],
            "ApprovedByRole" => $actor["Role"],
            "UpdatedAt" => gmdate("Y-m-d H:i:s")
        ];
        return $state["approvals"][$key];
    }, true);
}

function getMedStockRecordApprovals($resourceName = null)
{
    return medStockWithSecurityState(function (&$state) use ($resourceName) {
        $approvals = is_array($state["approvals"] ?? null) ? array_values($state["approvals"]) : [];
        if ($resourceName !== null) {
            $approvals = array_values(array_filter(
                $approvals,
                fn($approval) => $approval["Resource"] === $resourceName
            ));
        }
        return $approvals;
    });
}

function medStockHandleManagementRequest($conn)
{
    $resources = [
        "items" => [
            "id" => "ItemID", "list" => "getItems", "one" => "getItem",
            "create" => "addItem", "update" => "updateItem", "delete" => "deleteItem",
            "required" => ["ItemName", "Category", "UnitOfMeasurement", "ReorderPoint"],
            "fields" => ["ItemName", "Description", "Category", "UnitOfMeasurement", "ReorderPoint", "SupplierID"],
            "integers" => ["SupplierID"], "decimals" => ["ReorderPoint"],
            "nullable" => ["SupplierID"]
        ],
        "suppliers" => [
            "id" => "SupplierID", "list" => "getSuppliers", "one" => "getSupplier",
            "create" => "addSupplier", "update" => "updateSupplier", "delete" => "deleteSupplier",
            "required" => ["SupplierName"], "fields" => ["SupplierName", "ContactInformation"]
        ],
        "orders" => [
            "id" => "OrderID", "list" => "getOrders", "one" => "getOrder",
            "create" => "addOrder", "update" => "updateOrder", "delete" => "deleteOrder",
            "required" => ["SupplierID", "OrderDate"],
            "fields" => ["SupplierID", "OrderDate", "ExpectedDeliveryDate", "Status"],
            "dateFields" => ["OrderDate", "ExpectedDeliveryDate"],
            "integers" => ["SupplierID"], "nullable" => ["ExpectedDeliveryDate"]
        ],
        "orderitems" => [
            "id" => "OrderItemID", "list" => "getOrderItems",
            "create" => "addOrderItem", "update" => "updateOrderItem", "delete" => "deleteOrderItem",
            "required" => ["OrderID", "ItemID", "QuantityOrdered", "UnitPrice"],
            "fields" => ["OrderID", "ItemID", "QuantityOrdered", "UnitPrice"],
            "integers" => ["OrderID", "ItemID", "QuantityOrdered"], "decimals" => ["UnitPrice"]
        ],
        "equipment" => [
            "id" => "EquipmentID", "list" => "getEquipment", "one" => "getOneEquipment",
            "create" => "addEquipment", "update" => "updateEquipment", "delete" => "deleteEquipment",
            "required" => ["EquipmentName", "EquipmentCondition"],
            "fields" => ["EquipmentName", "Description", "EquipmentCondition", "Location", "MaintenanceSchedule"],
            "dateFields" => ["MaintenanceSchedule"]
        ],
        "maintenance" => [
            "id" => "MaintenanceID", "list" => "getMaintenance",
            "create" => "addMaintenance", "update" => "updateMaintenance", "delete" => "deleteMaintenance",
            "required" => ["EquipmentID", "MaintenanceDate"],
            "fields" => ["EquipmentID", "MaintenanceDate", "Description", "Cost", "Technician"],
            "dateFields" => ["MaintenanceDate"],
            "integers" => ["EquipmentID"], "decimals" => ["Cost"], "nullable" => ["Cost"]
        ],
        "users" => [
            "id" => "UserID", "list" => "getUsers", "one" => "getUser",
            "create" => "addUser", "update" => "updateUser", "delete" => "deleteUser",
            "required" => ["Username", "Role"], "fields" => ["Username", "Role", "Password"]
        ],
        "accesscontrol" => [
            "id" => "AccessControlID", "list" => "getAccessControl",
            "create" => "addAccessControl", "update" => "updateAccessControl", "delete" => "deleteAccessControl",
            "required" => ["UserID", "AccessLevel"],
            "fields" => ["UserID", "ItemID", "AccessLevel"],
            "integers" => ["UserID", "ItemID"], "nullable" => ["ItemID"]
        ],
        "transactions" => [
            "id" => "TransactionID", "list" => "getTransactions",
            "required" => ["ItemID", "TransactionType", "Quantity"],
            "fields" => ["ItemID", "TransactionType", "Quantity", "Remarks"],
            "integers" => ["ItemID", "Quantity"], "create" => "addTransaction"
        ]
    ];
    $resourceName = $_GET["resource"] ?? "";
    if (!isset($resources[$resourceName])) {
        sendResponse(["error" => "Unknown management resource"], 404);
    }

    $resource = $resources[$resourceName];
    $modules = [
        "items" => "Items", "suppliers" => "Suppliers", "orders" => "Orders",
        "orderitems" => "Order Items", "equipment" => "Equipment",
        "maintenance" => "Maintenance", "users" => "Users",
        "accesscontrol" => "Access Control", "transactions" => "Transactions"
    ];
    $method = $_SERVER["REQUEST_METHOD"];
    $user = requireMedStockAuthentication($conn, $method !== "GET");
    $actions = ["GET" => "view", "POST" => "create", "PUT" => "edit", "DELETE" => "delete"];
    if (isset($actions[$method])) {
        requireMedStockPermission($conn, $user, $modules[$resourceName], $actions[$method]);
    }
    $adminLockHeld = false;

    try {
        if ($method === "GET") {
            $rows = call_user_func($resource["list"], $conn);
            if ($resourceName === "users") {
                foreach ($rows as &$row) {
                    $row["Permissions"] = getUserPermissions($conn, $row["UserID"]);
                }
                unset($row);
            }
            if (isset($_GET["id"])) {
                $id = filter_var($_GET["id"], FILTER_VALIDATE_INT);
                if (!$id || $id < 1) {
                    sendResponse(["error" => "A valid record ID is required"], 400);
                }
                if (isset($resource["one"])) {
                    $row = call_user_func($resource["one"], $conn, $id);
                } else {
                    $row = null;
                    foreach ($rows as $record) {
                        if ((int)$record[$resource["id"]] === $id) {
                            $row = $record;
                            break;
                        }
                    }
                }
                if (!$row) {
                    sendResponse(["error" => "Record not found"], 404);
                }
                sendResponse($row);
            }
            sendResponse($rows);
        }

        if (!in_array($method, ["POST", "PUT", "DELETE"], true)) {
            header("Allow: GET, POST, PUT, DELETE, OPTIONS");
            sendResponse(["error" => "Request method not supported"], 405);
        }

        if ($method === "DELETE") {
            if (!isset($resource["delete"])) {
                header("Allow: GET, POST");
                sendResponse(["error" => "This resource cannot be deleted"], 405);
            }
            $id = filter_var($_GET["id"] ?? null, FILTER_VALIDATE_INT);
            if (!$id || $id < 1) {
                sendResponse(["error" => "A valid record ID is required"], 400);
            }
            $existing = isset($resource["one"])
                ? call_user_func($resource["one"], $conn, $id)
                : null;
            if (!isset($resource["one"])) {
                foreach (call_user_func($resource["list"], $conn) as $record) {
                    if ((int)$record[$resource["id"]] === $id) {
                        $existing = $record;
                        break;
                    }
                }
            }
            if (!$existing) {
                sendResponse(["error" => "Record not found"], 404);
            }
            if ($resourceName === "users" && normalizeMedStockRole($existing["Role"]) === "Admin") {
                if (!acquireAdminAccountLock($conn)) {
                    sendResponse(["error" => "Administrator capacity is busy. Try again."], 503);
                }
                $adminLockHeld = true;
                $adminCount = (int)$conn->query(
                    "SELECT COUNT(*) FROM users WHERE LOWER(Role) = 'admin'"
                )->fetchColumn();
                if ($adminCount <= 1) {
                    releaseAdminAccountLock($conn);
                    $adminLockHeld = false;
                    sendResponse(["error" => "The last administrator cannot be deleted."], 409);
                }
            }
            $conn->beginTransaction();
            call_user_func($resource["delete"], $conn, $id);
            writeAuditEvent($conn, $user["UserID"], $user["Username"], $resourceName . "_deleted", $resourceName, $id);
            if ($resourceName === "users") {
                removeRegistrationDate($id);
            }
            $conn->commit();
            if ($adminLockHeld) {
                releaseAdminAccountLock($conn);
                $adminLockHeld = false;
            }
            sendResponse(["message" => "Record deleted successfully"]);
        }

        if (($method === "PUT" && !isset($resource["update"])) ||
            ($method === "POST" && !isset($resource["create"]))) {
            header("Allow: GET, POST, PUT, DELETE, OPTIONS");
            sendResponse(["error" => "This operation is not supported"], 405);
        }

        $input = getRequestData();
        $required = $resource["required"];
        if ($resourceName === "users" && $method === "POST") {
            $required[] = "Password";
        }
        if (!requiredFields($input, $required)) {
            sendResponse(["error" => "Required fields are missing"], 400);
        }
        if ($resourceName === "accesscontrol") {
            $accessLevel = trim((string)($input["AccessLevel"] ?? ""));
            $validAccessLevels = ["No Access", "Read-Only", "Read-Write"];
            if (!in_array($accessLevel, $validAccessLevels, true)) {
                sendResponse(["error" => "Choose a valid access level."], 400);
            }
        }
        if ($resourceName === "equipment") {
            $equipmentCondition = $input["EquipmentCondition"] ?? "";
            $validEquipmentConditions = ["New", "Used", "Under Repair", "Damaged"];
            if (!in_array($equipmentCondition, $validEquipmentConditions, true)) {
                sendResponse(["error" => "Choose a valid equipment condition."], 400);
            }
        }
        $data = [];
        foreach ($resource["fields"] as $field) {
            if (!array_key_exists($field, $input)) {
                continue;
            }
            $value = $input[$field];
            if (isset($resource["integers"]) && in_array($field, $resource["integers"], true)) {
                if (($value === "" || $value === null) && in_array($field, $resource["nullable"] ?? [], true)) {
                    $data[$field] = null;
                } elseif (!is_numeric($value) || (int)$value < 1) {
                    sendResponse(["error" => "$field must be a positive whole number"], 400);
                } else {
                    $data[$field] = (int)$value;
                }
            } elseif (isset($resource["decimals"]) && in_array($field, $resource["decimals"], true)) {
                if (($value === "" || $value === null) && in_array($field, $resource["nullable"] ?? [], true)) {
                    $data[$field] = null;
                } elseif (!is_numeric($value) || (float)$value < 0) {
                    sendResponse(["error" => "$field must be a non-negative number"], 400);
                } else {
                    $data[$field] = (float)$value;
                }
            } else {
                $data[$field] = $value === "" ? null : $value;
            }
        }

        if ($resourceName === "users" && $method === "PUT" && empty($data["Password"])) {
            unset($data["Password"]);
        }
        if ($method === "POST") {
            foreach ($resource["dateFields"] ?? [] as $field) {
                validateForwardDate($data[$field] ?? null, date("Y-m-d"), $field);
            }
        }
        if ($method === "POST") {
            if ($resourceName === "transactions") {
                $result = addTransaction($conn, $data, $user);
                sendResponse([
                    "message" => "Transaction recorded successfully",
                    "TransactionID" => $result["TransactionID"],
                    "PreviousStock" => $result["PreviousStock"],
                    "NewStock" => $result["NewStock"]
                ], 201);
            }
            if ($resourceName === "users") {
                $allowedRoles = array_merge(["Admin", "Staff"], getMedStockStaffRoles());
                if (!in_array($data["Role"], $allowedRoles, true)) {
                    sendResponse(["error" => "Choose a valid system role."], 400);
                }
                if ($data["Role"] !== "Admin") {
                    sendResponse(["error" => "Staff accounts must be created by approving a registration."], 403);
                }
                if (!is_string($data["Password"]) || strlen($data["Password"]) < 12) {
                    sendResponse(["error" => "Passwords must contain at least 12 characters."], 400);
                }
                if (!acquireAdminAccountLock($conn)) {
                    sendResponse(["error" => "Administrator capacity is busy. Try again."], 503);
                }
                $adminLockHeld = true;
                $adminCount = (int)$conn->query(
                    "SELECT COUNT(*) FROM users WHERE LOWER(Role) = 'admin'"
                )->fetchColumn();
                if ($adminCount >= 2) {
                    releaseAdminAccountLock($conn);
                    $adminLockHeld = false;
                    sendResponse(["error" => "The system allows no more than two administrators."], 409);
                }
            }
            $conn->beginTransaction();
            $recordId = call_user_func($resource["create"], $conn, $data);
            $details = ["fields" => array_values(array_diff(array_keys($data), ["Password"]))];
            if ($resourceName === "users") {
                $details["permissions"] = $data["Role"] === "Admin" ? "all" : getUserPermissions($conn, $recordId);
            }
            writeAuditEvent($conn, $user["UserID"], $user["Username"], $resourceName . "_created", $resourceName, $recordId, $details);
            $conn->commit();
            if ($adminLockHeld) {
                releaseAdminAccountLock($conn);
                $adminLockHeld = false;
            }
            sendResponse(["message" => "Record created successfully", $resource["id"] => $recordId], 201);
        }

        $id = filter_var($_GET["id"] ?? $input[$resource["id"]] ?? null, FILTER_VALIDATE_INT);
        if (!$id || $id < 1) {
            sendResponse(["error" => "A valid record ID is required"], 400);
        }
        $existing = isset($resource["one"]) ? call_user_func($resource["one"], $conn, $id) : null;
        if (!isset($resource["one"])) {
            foreach (call_user_func($resource["list"], $conn) as $record) {
                if ((int)$record[$resource["id"]] === $id) {
                    $existing = $record;
                    break;
                }
            }
        }
        if (!$existing) {
            sendResponse(["error" => "Record not found"], 404);
        }
        foreach ($resource["dateFields"] ?? [] as $field) {
            $minimumDate = isValidMedStockDate($existing[$field] ?? null)
                ? $existing[$field]
                : date("Y-m-d");
            validateForwardDate($data[$field] ?? null, $minimumDate, $field);
        }
        if ($resourceName === "users" &&
            !in_array($data["Role"], array_merge(["Admin", "Staff"], getMedStockStaffRoles()), true)) {
            sendResponse(["error" => "Choose a valid system role."], 400);
        }
        $permissions = $resourceName === "users" ? ($input["Permissions"] ?? []) : null;
        if ($resourceName === "users" && isset($data["Password"]) &&
            (!is_string($data["Password"]) || strlen($data["Password"]) < 12)) {
            sendResponse(["error" => "Passwords must contain at least 12 characters."], 400);
        }
        $changesAdminCount = $resourceName === "users" &&
            normalizeMedStockRole($existing["Role"]) !== normalizeMedStockRole($data["Role"]) &&
            (normalizeMedStockRole($existing["Role"]) === "Admin" || $data["Role"] === "Admin");
        if ($changesAdminCount) {
            if (!acquireAdminAccountLock($conn)) {
                sendResponse(["error" => "Administrator capacity is busy. Try again."], 503);
            }
            $adminLockHeld = true;
            $adminCount = (int)$conn->query(
                "SELECT COUNT(*) FROM users WHERE LOWER(Role) = 'admin'"
            )->fetchColumn();
            if (normalizeMedStockRole($existing["Role"]) !== "Admin" && $data["Role"] === "Admin" &&
                $adminCount >= 2) {
                releaseAdminAccountLock($conn);
                $adminLockHeld = false;
                sendResponse(["error" => "The system allows no more than two administrators."], 409);
            }
            if (normalizeMedStockRole($existing["Role"]) === "Admin" && $data["Role"] !== "Admin" &&
                $adminCount <= 1) {
                releaseAdminAccountLock($conn);
                $adminLockHeld = false;
                sendResponse(["error" => "The last administrator cannot be demoted."], 409);
            }
        }
        $conn->beginTransaction();
        call_user_func($resource["update"], $conn, $id, $data);
        if ($resourceName === "users" && $data["Role"] !== "Admin") {
            saveUserPermissions($conn, $id, $permissions);
        }
        $details = ["fields" => array_values(array_diff(array_keys($data), ["Password"]))];
        if ($resourceName === "users") {
            $details["permissions"] = $data["Role"] === "Admin" ? "all" : getUserPermissions($conn, $id);
        }
        writeAuditEvent($conn, $user["UserID"], $user["Username"], $resourceName . "_updated", $resourceName, $id, $details);
        $conn->commit();
        if ($adminLockHeld) {
            releaseAdminAccountLock($conn);
            $adminLockHeld = false;
        }
        sendResponse(["message" => "Record updated successfully"]);
    } catch (PDOException $error) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        if ($adminLockHeld) {
            releaseAdminAccountLock($conn);
        }
        error_log($error->getMessage());
        if ($resourceName === "users" && $error->getCode() === "23000") {
            sendResponse(["error" => "That username is already in use."], 409);
        }
        sendResponse(["error" => "The request could not be completed. Check the record values and database constraints."], 500);
    } catch (Exception $error) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        if ($adminLockHeld) {
            releaseAdminAccountLock($conn);
        }
        sendResponse(["error" => $error->getMessage()], 400);
    } catch (Throwable $error) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        if ($adminLockHeld) {
            releaseAdminAccountLock($conn);
        }
        error_log($error->getMessage());
        sendResponse(["error" => "The request could not be completed."], 500);
    }
}

function medStockHandleInventoryRequest($conn)
{
    $method = $_SERVER["REQUEST_METHOD"];
    $user = requireMedStockAuthentication($conn, $method !== "GET");
    $actions = ["GET" => "view", "POST" => "create", "PUT" => "edit", "DELETE" => "delete"];
    if (isset($actions[$method])) {
        requireMedStockPermission($conn, $user, "Inventory", $actions[$method]);
    }
    try {
        if ($method === "GET") {
            if (isset($_GET["item_id"])) {
                $itemID = (int)$_GET["item_id"];
                if ($itemID <= 0) {
                    sendResponse(["error" => "Invalid item ID"], 400);
                }
                sendResponse(getItemInventory($conn, $itemID));
            }
            sendResponse(getInventory($conn));
        }
        if ($method === "POST" || $method === "PUT") {
            $data = getRequestData();
            $inventoryID = 0;
            if ($method === "PUT") {
                $inventoryID = isset($_GET["id"]) ? (int)$_GET["id"] : (int)($data["InventoryID"] ?? 0);
                if ($inventoryID <= 0) {
                    sendResponse(["error" => "A valid InventoryID is required"], 400);
                }
                $existing = null;
                foreach (getInventory($conn) as $record) {
                    if ((int)$record["InventoryID"] === $inventoryID) {
                        $existing = $record;
                        break;
                    }
                }
                if (!$existing) {
                    sendResponse(["error" => "Inventory record not found"], 404);
                }
            }
            if (!isset($data["QuantityInStock"]) || $data["QuantityInStock"] === "" ||
                !is_numeric($data["QuantityInStock"]) || (float)$data["QuantityInStock"] < 0 ||
                (float)$data["QuantityInStock"] != (int)$data["QuantityInStock"]) {
                sendResponse(["error" => "QuantityInStock must be a non-negative whole number"], 400);
            }
            if (isset($data["ItemID"]) && $data["ItemID"] !== "" &&
                (!is_numeric($data["ItemID"]) || (int)$data["ItemID"] <= 0)) {
                sendResponse(["error" => "Invalid ItemID"], 400);
            }
            $data["ItemID"] = empty($data["ItemID"]) ? null : (int)$data["ItemID"];
            foreach (["PurchasePrice", "ExpiryDate", "Location"] as $field) {
                $data[$field] = ($data[$field] ?? "") === "" ? null : $data[$field];
            }
            $minimumExpiryDate = $method === "PUT" &&
                isValidMedStockDate($existing["ExpiryDate"] ?? null)
                ? $existing["ExpiryDate"]
                : date("Y-m-d");
            validateForwardDate($data["ExpiryDate"], $minimumExpiryDate, "ExpiryDate");
            if ($data["PurchasePrice"] !== null &&
                (!is_numeric($data["PurchasePrice"]) || (float)$data["PurchasePrice"] < 0)) {
                sendResponse(["error" => "PurchasePrice must be a non-negative number"], 400);
            }
            $data["QuantityInStock"] = (int)$data["QuantityInStock"];
            $conn->beginTransaction();
            if ($method === "POST") {
                $inventoryID = addInventory($conn, $data);
                $event = "inventory_created";
            } else {
                if (!updateInventory($conn, $inventoryID, $data)) {
                    $conn->rollBack();
                    sendResponse(["error" => "Failed to update inventory"], 500);
                }
                $event = "inventory_updated";
            }
            writeAuditEvent($conn, $user["UserID"], $user["Username"], $event, "inventory", $inventoryID,
                ["fields" => ["ItemID", "QuantityInStock", "PurchasePrice", "ExpiryDate", "Location"]]);
            $conn->commit();
            sendResponse(
                $method === "POST"
                    ? ["message" => "Inventory added successfully", "InventoryID" => $inventoryID]
                    : ["message" => "Inventory updated successfully"],
                $method === "POST" ? 201 : 200
            );
        }
        if ($method === "DELETE") {
            $inventoryID = isset($_GET["id"]) ? (int)$_GET["id"] : 0;
            if ($inventoryID <= 0) {
                sendResponse(["error" => "A valid InventoryID is required"], 400);
            }
            $exists = false;
            foreach (getInventory($conn) as $record) {
                if ((int)$record["InventoryID"] === $inventoryID) {
                    $exists = true;
                    break;
                }
            }
            if (!$exists) {
                sendResponse(["error" => "Inventory record not found"], 404);
            }
            $conn->beginTransaction();
            if (!deleteInventory($conn, $inventoryID)) {
                $conn->rollBack();
                sendResponse(["error" => "Failed to delete inventory"], 500);
            }
            writeAuditEvent($conn, $user["UserID"], $user["Username"], "inventory_deleted", "inventory", $inventoryID);
            $conn->commit();
            sendResponse(["message" => "Inventory deleted successfully"]);
        }
        header("Allow: GET, POST, PUT, DELETE");
        sendResponse(["error" => "Request method not supported"], 405);
    } catch (Throwable $error) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        error_log($error->getMessage());
        sendResponse(["error" => "An internal server error occurred"], 500);
    }
}

function medStockHandleAuthRequest($conn)
{
    $action = $_GET["action"] ?? "";
    $method = $_SERVER["REQUEST_METHOD"];
    $allowedOrigins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8081",
        "http://127.0.0.1:8081"
    ];
    try {
        if ($action === "register" && $method === "POST") {
            $origin = $_SERVER["HTTP_ORIGIN"] ?? "";
            $contentType = strtolower(trim(explode(";", $_SERVER["CONTENT_TYPE"] ?? "")[0]));
            if ($origin !== "" && !in_array($origin, $allowedOrigins, true)) {
                sendResponse(["error" => "Registration origin is not allowed."], 403);
            }
            if ($contentType !== "application/json") {
                sendResponse(["error" => "Registration must use JSON."], 415);
            }
            $data = getRequestData();
            $username = $data["Username"] ?? "";
            $password = $data["Password"] ?? "";
            $requestedRole = $data["Role"] ?? "";
            if (!is_string($username) || !is_string($password) ||
                !is_string($requestedRole) ||
                !in_array($requestedRole, getMedStockStaffRoles(), true)) {
                sendResponse(["error" => "Choose a valid staff role and enter text username and password values."], 400);
            }
            $username = trim($username);
            if ($username === "" || strlen($username) > 100 || strlen($password) < 12) {
                sendResponse(["error" => "Enter a username and a password of at least 12 characters."], 400);
            }
            $conn->beginTransaction();
            try {
                $insert = $conn->prepare(
                    "INSERT INTO users (Username, PasswordHash, Role) VALUES (:Username, :PasswordHash, 'Pending')"
                );
                $insert->execute([":Username" => $username, ":PasswordHash" => password_hash($password, PASSWORD_DEFAULT)]);
                $userID = (int)$conn->lastInsertId();
                setRegistrationDate($userID, $requestedRole);
                writeAuditEvent($conn, null, $username, "registration_submitted", "users", $userID, [
                    "Role" => "Pending",
                    "RequestedRole" => $requestedRole
                ]);
                $conn->commit();
            } catch (Throwable $error) {
                if ($conn->inTransaction()) {
                    $conn->rollBack();
                }
                throw $error;
            }
            sendResponse(["message" => "Registration submitted. An administrator must approve your selected role before you can sign in."], 201);
        }
        if ($action === "login" && $method === "POST") {
            $data = getRequestData();
            $username = $data["Username"] ?? "";
            $password = $data["Password"] ?? "";
            if (!is_string($username) || !is_string($password)) {
                sendResponse(["error" => "Username and password must be text values."], 400);
            }
            $username = trim($username);
            if ($username === "" || $password === "") {
                sendResponse(["error" => "Username and password are required."], 400);
            }
            $query = $conn->prepare("SELECT UserID, Username, PasswordHash, Role FROM users WHERE Username = :Username");
            $query->execute([":Username" => $username]);
            $user = $query->fetch(PDO::FETCH_ASSOC);
            if ($user) {
                $user["Role"] = normalizeMedStockRole($user["Role"]);
            }
            if (!$user || !password_verify($password, $user["PasswordHash"])) {
                writeAuditEvent($conn, $user ? (int)$user["UserID"] : null, $username, "login_failed", "sessions");
                sendResponse(["error" => "Invalid username or password."], 401);
            }
            if ($user["Role"] === "Pending") {
                writeAuditEvent($conn, (int)$user["UserID"], $user["Username"], "login_denied_pending_approval", "users", $user["UserID"]);
                sendResponse(["error" => "Your registration is awaiting administrator approval."], 403);
            }
            unset($user["PasswordHash"]);
            sendResponse(createMedStockSession($conn, $user, "login"));
        }
        if ($action === "session" && $method === "GET") {
            $user = requireMedStockAuthentication($conn);
            sendResponse([
                "user" => $user,
                "permissions" => $user["Role"] === "Admin" ? [] : getUserPermissions($conn, $user["UserID"]),
                "csrfToken" => $_SESSION["CsrfToken"],
                "idleTimeoutSeconds" => 300
            ]);
        }
        if ($action === "heartbeat" && $method === "POST") {
            requireMedStockAuthentication($conn, true);
            sendResponse(["message" => "Session activity recorded"]);
        }
        if ($action === "logout" && $method === "POST") {
            requireMedStockAuthentication($conn, true);
            endMedStockSession($conn, hash("sha256", session_id()), "manual");
            destroyMedStockSession();
            sendResponse(["message" => "Signed out successfully"]);
        }
        if ($action === "record-approvals" && $method === "GET") {
            requireMedStockAuthentication($conn);
            $resourceName = trim((string)($_GET["resource"] ?? ""));
            sendResponse(getMedStockRecordApprovals($resourceName ?: null));
        }
        if ($action === "set-record-approval" && $method === "POST") {
            $user = requireMedStockAuthentication($conn, true);
            $role = normalizeMedStockRole($user["Role"]);
            if (!in_array($role, ["Admin", "Finance"], true)) {
                sendResponse(["error" => "This action is not available."], 403);
            }
            $data = getRequestData();
            $resourceName = trim((string)($data["Resource"] ?? ""));
            $recordID = filter_var($data["RecordID"] ?? null, FILTER_VALIDATE_INT);
            $status = trim((string)($data["Status"] ?? ""));
            if (!in_array($resourceName, ["inventory", "orderitems", "maintenance"], true) ||
                !$recordID || $recordID < 1 ||
                !in_array($status, ["Approved", "Disapproved", "Pending"], true)) {
                sendResponse(["error" => "A valid approval record is required."], 400);
            }
            $approval = setMedStockRecordApproval($resourceName, $recordID, $status, $user);
            writeAuditEvent(
                $conn,
                $user["UserID"],
                $user["Username"],
                $resourceName . "_approval_" . strtolower($status),
                $resourceName,
                $recordID,
                ["Status" => $status]
            );
            sendResponse(["message" => "Approval updated.", "approval" => $approval]);
        }

        $adminActions = ["sessions", "audit", "clear-history", "revoke", "registrations", "approve-registration", "reject-registration"];
        if (in_array($action, $adminActions, true)) {
            $user = requireMedStockAuthentication($conn, $method !== "GET");
            requireMedStockAdmin($user);
            if ($action === "registrations" && $method === "GET") {
                sendResponse(getPendingRegistrations($conn));
            }
            if ($action === "approve-registration" && $method === "POST") {
                $data = getRequestData();
                $pendingID = filter_var($data["UserID"] ?? null, FILTER_VALIDATE_INT);
                if (!$pendingID || $pendingID < 1) {
                    sendResponse(["error" => "A valid pending user is required."], 400);
                }
                $requestedRole = getRegistrationRole($pendingID);
                if (!in_array($requestedRole, getMedStockStaffRoles(), true)) {
                    $requestedRole = "Staff";
                }
                $conn->beginTransaction();
                try {
                    $pendingQuery = $conn->prepare(
                        "SELECT Username FROM users WHERE UserID = :UserID AND Role = 'Pending' FOR UPDATE"
                    );
                    $pendingQuery->execute([":UserID" => $pendingID]);
                    $pendingUser = $pendingQuery->fetch(PDO::FETCH_ASSOC);
                    if (!$pendingUser) {
                        $conn->rollBack();
                        sendResponse(["error" => "Pending user not found."], 404);
                    }
                    $update = $conn->prepare("UPDATE users SET Role = :Role WHERE UserID = :UserID AND Role = 'Pending'");
                    $update->execute([":Role" => $requestedRole, ":UserID" => $pendingID]);
                    if ($update->rowCount() !== 1) {
                        $conn->rollBack();
                        sendResponse(["error" => "Pending user not found."], 404);
                    }
                    removeRegistrationDate($pendingID);
                    writeAuditEvent(
                        $conn,
                        $user["UserID"],
                        $user["Username"],
                        "registration_approved",
                        "users",
                        $pendingID,
                        ["Username" => $pendingUser["Username"], "Role" => $requestedRole]
                    );
                    $conn->commit();
                } catch (Throwable $error) {
                    if ($conn->inTransaction()) {
                        $conn->rollBack();
                    }
                    throw $error;
                }
                sendResponse(["message" => "Registration approved as $requestedRole.", "UserID" => $pendingID, "Role" => $requestedRole], 201);
            }
            if ($action === "reject-registration" && $method === "POST") {
                $data = getRequestData();
                $pendingID = filter_var($data["UserID"] ?? null, FILTER_VALIDATE_INT);
                if (!$pendingID || $pendingID < 1) {
                    sendResponse(["error" => "A valid pending user is required."], 400);
                }
                $query = $conn->prepare("SELECT Username FROM users WHERE UserID = :UserID AND Role = 'Pending'");
                $query->execute([":UserID" => $pendingID]);
                $pendingUser = $query->fetch(PDO::FETCH_ASSOC);
                if (!$pendingUser) {
                    sendResponse(["error" => "Pending user not found."], 404);
                }
                $conn->beginTransaction();
                try {
                    $delete = $conn->prepare("DELETE FROM users WHERE UserID = :UserID AND Role = 'Pending'");
                    $delete->execute([":UserID" => $pendingID]);
                    if ($delete->rowCount() !== 1) {
                        $conn->rollBack();
                        sendResponse(["error" => "Pending user not found."], 404);
                    }
                    removeRegistrationDate($pendingID);
                    writeAuditEvent($conn, $user["UserID"], $user["Username"], "registration_rejected", "users", $pendingID, ["Username" => $pendingUser["Username"]]);
                    $conn->commit();
                } catch (Throwable $error) {
                    if ($conn->inTransaction()) {
                        $conn->rollBack();
                    }
                    throw $error;
                }
                sendResponse(["message" => "Registration rejected."]);
            }
            if ($action === "sessions" && $method === "GET") {
                sendResponse(getMedStockSessions(hash("sha256", session_id())));
            }
            if ($action === "audit" && $method === "GET") {
                sendResponse(getMedStockAuditEvents());
            }
            if ($action === "clear-history" && $method === "POST") {
                medStockWithSecurityState(function (&$state) {
                    $state["sessions"] = [];
                    $state["audit"] = [];
                    $state["nextAuditID"] = 1;
                }, true);
                sendResponse(["message" => "Sign-in history cleared."]);
            }
            if ($action === "revoke" && $method === "POST") {
                $data = getRequestData();
                $sessionHash = $data["SessionHash"] ?? "";
                if (!is_string($sessionHash) || !preg_match('/^[a-f0-9]{64}$/', $sessionHash)) {
                    sendResponse(["error" => "A valid session is required."], 400);
                }
                if (!endMedStockSession($conn, $sessionHash, "revoked")) {
                    sendResponse(["error" => "The session is already closed."], 404);
                }
                writeAuditEvent($conn, $user["UserID"], $user["Username"], "session_revoked", "sessions", $sessionHash);
                if (hash_equals(hash("sha256", session_id()), $sessionHash)) {
                    destroyMedStockSession();
                }
                sendResponse(["message" => "Session revoked"]);
            }
        }
        header("Allow: GET, POST, OPTIONS");
        sendResponse(["error" => "Unsupported authentication request."], 405);
    } catch (PDOException $error) {
        error_log($error->getMessage());
        if ($error->getCode() === "23000") {
            sendResponse(["error" => "That username is already in use."], 409);
        }
        sendResponse(["error" => "The authentication request could not be completed."], 500);
    } catch (Throwable $error) {
        error_log($error->getMessage());
        sendResponse(["error" => "The authentication request could not be completed."], 500);
    }
}

function medStockRunApi()
{
    $allowedOrigins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8081",
        "http://127.0.0.1:8081"
    ];
    $origin = $_SERVER["HTTP_ORIGIN"] ?? "";
    if ($origin !== "" && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: " . $origin);
        header("Access-Control-Allow-Credentials: true");
        header("Vary: Origin");
    }
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, X-CSRF-Token");
    header("Content-Type: application/json");
    if (($_SERVER["REQUEST_METHOD"] ?? "GET") === "OPTIONS") {
        http_response_code(204);
        exit;
    }

    require_once __DIR__ . "/config/database.php";
    $endpoint = $_GET["endpoint"] ?? "";
    if ($endpoint === "auth") {
        medStockHandleAuthRequest($conn);
    }
    if ($endpoint === "inventory") {
        medStockHandleInventoryRequest($conn);
    }
    if ($endpoint === "items") {
        $_GET["resource"] = "items";
        medStockHandleManagementRequest($conn);
    }
    if ($endpoint === "management") {
        medStockHandleManagementRequest($conn);
    }
    sendResponse(["error" => "Unknown API endpoint"], 404);
}

if (isset($_SERVER["SCRIPT_FILENAME"]) &&
    realpath($_SERVER["SCRIPT_FILENAME"]) === realpath(__FILE__)) {
    medStockRunApi();
}