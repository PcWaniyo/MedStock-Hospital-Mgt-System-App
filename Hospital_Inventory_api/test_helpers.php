
<?php
require_once __DIR__ . "/config/database.php";
require_once __DIR__ . "/functions.php";

function testResult($name, $callback)
{
    try {
        $result = $callback();

        if ($result === false) {
            echo "<p style='color:red'>FAIL: "
                . htmlspecialchars($name) . "</p>";
            return false;
        }

        echo "<p style='color:green'>PASS: "
            . htmlspecialchars($name) . "</p>";
        return true;

    } catch (Throwable $e) {
        echo "<p style='color:red'>FAIL: "
            . htmlspecialchars($name) . " — "
            . htmlspecialchars($e->getMessage()) . "</p>";
        return false;
    }
}

function testHeading($title)
{
    echo "<h2>" . htmlspecialchars($title) . "</h2>";
}

function testId($conn, $table, $idColumn, $matchColumn, $value)
{
    $allowed = [
        "items" => ["ItemID", "ItemName"],
        "suppliers" => ["SupplierID", "SupplierName"],
        "inventory" => ["InventoryID", "ItemID"],
        "transactions" => ["TransactionID", "ItemID"],
        "orders" => ["OrderID", "SupplierID"],
        "orderitems" => ["OrderItemID", "OrderID"],
        "equipment" => ["EquipmentID", "EquipmentName"],
        "equipmentmaintenance" => ["MaintenanceID", "EquipmentID"],
        "users" => ["UserID", "Username"],
        "accesscontrol" => ["AccessControlID", "UserID"]
    ];

    if (
        !isset($allowed[$table]) ||
        !in_array($idColumn, $allowed[$table], true) ||
        !in_array($matchColumn, $allowed[$table], true)
    ) {
        throw new Exception("Invalid test lookup.");
    }

    $stmt = $conn->prepare(
        "SELECT `$idColumn` FROM `$table`
         WHERE `$matchColumn` = ? LIMIT 1"
    );
    $stmt->execute([$value]);
    $id = $stmt->fetchColumn();

    return $id === false ? null : (int)$id;
}

function testCount($conn, $table, $idColumn, $id)
{
    $allowed = [
        "items" => "ItemID",
        "suppliers" => "SupplierID",
        "inventory" => "InventoryID",
        "transactions" => "TransactionID",
        "orders" => "OrderID",
        "orderitems" => "OrderItemID",
        "equipment" => "EquipmentID",
        "equipmentmaintenance" => "MaintenanceID",
        "users" => "UserID",
        "accesscontrol" => "AccessControlID"
    ];

    if (!isset($allowed[$table]) || $allowed[$table] !== $idColumn) {
        throw new Exception("Invalid test verification.");
    }

    $stmt = $conn->prepare(
        "SELECT COUNT(*) FROM `$table` WHERE `$idColumn` = ?"
    );
    $stmt->execute([$id]);

    return (int)$stmt->fetchColumn();
}

echo "<p>Test helper loaded.</p>";
?>
