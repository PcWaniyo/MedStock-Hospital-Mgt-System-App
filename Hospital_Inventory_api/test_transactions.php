
<?php
require_once "test_helpers.php";
testHeading("Transactions Tests");

$sid = $iid = $invID = $tid = null;
$sName = "TEST_SUPPLIER_" . uniqid();
$iName = "TEST_ITEM_" . uniqid();
$remarks = "TEST_TRANSACTION_" . uniqid();

try {
    $stmt = $conn->prepare(
        "INSERT INTO suppliers (SupplierName, ContactInformation)
         VALUES (?, ?)"
    );
    $stmt->execute([$sName, "Temporary supplier"]);
    $sid = (int)$conn->lastInsertId();

    $stmt = $conn->prepare(
        "INSERT INTO items
         (ItemName, Description, Category, UnitOfMeasurement, ReorderPoint, SupplierID)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([
        $iName,
        "Test item",
        "Medical Supplies",
        "Pieces",
        5,
        $sid
    ]);
    $iid = (int)$conn->lastInsertId();

    $stmt = $conn->prepare(
        "INSERT INTO inventory
         (ItemID, QuantityInStock, PurchasePrice, ExpiryDate, Location)
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([$iid, 0, 1000, null, "Storage Room"]);
    $invID = (int)$conn->lastInsertId();

    testResult("getTransactions()", fn() => getTransactions($conn));

    testResult("addTransaction()", function () use ($conn, $iid, $remarks) {
        $result = addTransaction($conn, [
            "ItemID" => $iid,
            "TransactionType" => "Purchase",
            "Quantity" => 10,
            "Remarks" => $remarks
        ]);

        return is_array($result)
            && (int)$result["NewStock"] === 10;
    });

    $stmt = $conn->prepare(
        "SELECT TransactionID
         FROM transactions
         WHERE ItemID = ? AND Remarks = ?
         LIMIT 1"
    );
    $stmt->execute([$iid, $remarks]);
    $value = $stmt->fetchColumn();
    $tid = $value === false ? null : (int)$value;

    testResult("Verify added transaction", fn() => $tid !== null);

    $stmt = $conn->prepare(
        "SELECT QuantityInStock
         FROM inventory
         WHERE InventoryID = ?"
    );
    $stmt->execute([$invID]);
    $stock = $stmt->fetchColumn();

    testResult(
        "Verify inventory stock updated",
        fn() => $stock !== false && (int)$stock === 10
    );

    testResult(
        "getItemTransactions()",
        fn() => getItemTransactions($conn, $iid)
    );

} finally {
    if ($tid !== null) {
        $stmt = $conn->prepare(
            "DELETE FROM transactions WHERE TransactionID = ?"
        );
        $stmt->execute([$tid]);
    }

    if ($invID !== null) {
        $stmt = $conn->prepare(
            "DELETE FROM inventory WHERE InventoryID = ?"
        );
        $stmt->execute([$invID]);
    }

    if ($iid !== null) {
        $stmt = $conn->prepare(
            "DELETE FROM items WHERE ItemID = ?"
        );
        $stmt->execute([$iid]);
    }

    if ($sid !== null) {
        $stmt = $conn->prepare(
            "DELETE FROM suppliers WHERE SupplierID = ?"
        );
        $stmt->execute([$sid]);
    }
}
?>
