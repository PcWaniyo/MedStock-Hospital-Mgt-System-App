
<?php

require_once "config/database.php";
require_once "functions.php";

echo "<h1>Hospital Inventory System - Function Tests</h1>";

$functions = [
    "getItems", "getItem", "addItem", "updateItem", "deleteItem",
    "getSuppliers", "getSupplier", "addSupplier", "updateSupplier",
    "deleteSupplier",
    "getInventory", "getItemInventory", "addInventory",
    "updateInventory", "deleteInventory",
    "getTransactions", "getItemTransactions", "addTransaction",
    "getOrders", "getOrder", "addOrder", "updateOrder", "deleteOrder",
    "getOrderItems", "getOrderItemsByOrder", "addOrderItem",
    "updateOrderItem", "deleteOrderItem",
    "getEquipment", "getOneEquipment", "addEquipment",
    "updateEquipment", "deleteEquipment",
    "getMaintenance", "getEquipmentMaintenance", "addMaintenance",
    "updateMaintenance", "deleteMaintenance",
    "getUsers", "getUser", "addUser", "updateUser", "deleteUser",
    "loginUser",
    "getAccessControl", "getUserAccess", "addAccessControl",
    "updateAccessControl", "deleteAccessControl",
    "getRequestData", "sendResponse", "requiredFields"
];

$available = 0;
$missing = 0;

echo "<h2>1. Function availability</h2>";

foreach ($functions as $function) {
    if (function_exists($function)) {
        echo "PASS: " . htmlspecialchars($function) . "<br>";
        $available++;
    } else {
        echo "FAIL: Missing " . htmlspecialchars($function) . "<br>";
        $missing++;
    }
}

echo "<p>Available: $available / " . count($functions) . "</p>";
echo "<p>Missing: $missing</p>";

echo "<hr><h2>2. Database retrieval tests</h2>";

$readTests = [
    "getItems",
    "getSuppliers",
    "getInventory",
    "getTransactions",
    "getOrders",
    "getOrderItems",
    "getEquipment",
    "getMaintenance",
    "getUsers",
    "getAccessControl"
];

$passed = 0;
$failed = 0;

foreach ($readTests as $function) {
    echo "<p><strong>" . htmlspecialchars($function) . "():</strong> ";

    if (!function_exists($function)) {
        echo "SKIPPED - function is missing.</p>";
        $failed++;
        continue;
    }

    try {
        $result = $function($conn);

        if ($result === false) {
            echo "CHECK REQUIRED - returned false.</p>";
            $failed++;
        } else {
            echo "PASS - executed without an exception.";

            if (is_array($result)) {
                echo " Records returned: " . count($result);
            }

            echo "</p>";
            $passed++;
        }
    } catch (Throwable $e) {
        echo "FAIL - " . htmlspecialchars($e->getMessage()) . "</p>";
        $failed++;
    }
}

echo "<hr><h2>3. Invalid login test</h2>";

if (function_exists("loginUser")) {
    try {
        $loginResult = loginUser($conn, "__invalid_test_user__", "__invalid_test_password__");
        if ($loginResult === false || $loginResult === null) {
    echo "PASS: Invalid login was rejected.";
} else {
    echo "CHECK REQUIRED: Inspect the login result.";
    echo "<pre>";
    print_r($loginResult);
    echo "</pre>";
}
    } catch (Throwable $e) {
        echo "Login test needs checking: "
            . htmlspecialchars($e->getMessage());
    }
} else {
    echo "SKIPPED - loginUser() is missing.";
}

echo "<hr><h2>4. Summary</h2>";
echo "<p>Retrieval tests passed: $passed</p>";
echo "<p>Retrieval tests failed or need checking: $failed</p>";
echo "<p>These tests do not prove that add, update, delete, or access permissions work correctly.</p>";

?>
