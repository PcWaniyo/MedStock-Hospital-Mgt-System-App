```php
<?php

require_once "config/database.php";
require_once "functions.php";

$username = "test_user_001";
$password = "TestPass123!";
$role = "Storekeeper";

try {
    $stmt = $conn->prepare(
        "DELETE FROM users WHERE Username = ?"
    );
    $stmt->execute([$username]);

    $passwordHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    $stmt = $conn->prepare(
        "INSERT INTO users (Username, PasswordHash, Role)
         VALUES (?, ?, ?)"
    );

    $stmt->execute([
        $username,
        $passwordHash,
        $role
    ]);

    echo "<h3>Valid Login Test</h3>";
    echo "Temporary test user created successfully.<br>";

    $loginResult = loginUser(
        $conn,
        $username,
        $password
    );

    if ($loginResult !== false && $loginResult !== null) {
        echo "<p style='color:green;'>";
        echo "PASS: Login function accepted the correct credentials.";
        echo "</p>";
        echo "<pre>";
        print_r($loginResult);
        echo "</pre>";
    } else {
        echo "<p style='color:red;'>";
        echo "FAIL: Login function did not accept the correct credentials.";
        echo "</p>";
    }

} catch (Throwable $e) {
    echo "<p style='color:red;'>";
    echo "TEST ERROR: " . htmlspecialchars($e->getMessage());
    echo "</p>";

} finally {
    $stmt = $conn->prepare(
        "DELETE FROM users WHERE Username = ?"
    );
    $stmt->execute([$username]);

    echo "<p>Temporary test user removed.</p>";
}
?>
```