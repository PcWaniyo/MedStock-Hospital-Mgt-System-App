-- MedStock Hospital Inventory Management System
-- MySQL/MariaDB database setup

CREATE DATABASE IF NOT EXISTS `hospitalinventorydb_mobile`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `hospitalinventorydb_mobile`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `accesscontrol`;
DROP TABLE IF EXISTS `equipmentmaintenance`;
DROP TABLE IF EXISTS `transactions`;
DROP TABLE IF EXISTS `orderitems`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `inventory`;
DROP TABLE IF EXISTS `equipment`;
DROP TABLE IF EXISTS `items`;
DROP TABLE IF EXISTS `suppliers`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `users` (
  `UserID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `Username` VARCHAR(100) NOT NULL,
  `PasswordHash` VARCHAR(255) NOT NULL,
  `Role` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `uq_users_username` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `suppliers` (
  `SupplierID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SupplierName` VARCHAR(255) NOT NULL,
  `ContactInformation` TEXT NULL,
  PRIMARY KEY (`SupplierID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `items` (
  `ItemID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ItemName` VARCHAR(255) NOT NULL,
  `Description` TEXT NULL,
  `Category` VARCHAR(100) NOT NULL,
  `UnitOfMeasurement` VARCHAR(50) NOT NULL,
  `ReorderPoint` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `SupplierID` INT UNSIGNED NULL,
  PRIMARY KEY (`ItemID`),
  KEY `idx_items_supplier` (`SupplierID`),
  CONSTRAINT `fk_items_supplier`
    FOREIGN KEY (`SupplierID`) REFERENCES `suppliers` (`SupplierID`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventory` (
  `InventoryID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ItemID` INT UNSIGNED NULL,
  `QuantityInStock` INT UNSIGNED NOT NULL DEFAULT 0,
  `PurchasePrice` DECIMAL(12,2) NULL,
  `ExpiryDate` DATE NULL,
  `Location` VARCHAR(255) NULL,
  PRIMARY KEY (`InventoryID`),
  KEY `idx_inventory_item` (`ItemID`),
  CONSTRAINT `fk_inventory_item`
    FOREIGN KEY (`ItemID`) REFERENCES `items` (`ItemID`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `transactions` (
  `TransactionID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ItemID` INT UNSIGNED NOT NULL,
  `TransactionDate` DATETIME NOT NULL,
  `TransactionType` VARCHAR(20) NOT NULL,
  `Quantity` INT UNSIGNED NOT NULL,
  `Remarks` TEXT NULL,
  PRIMARY KEY (`TransactionID`),
  KEY `idx_transactions_item` (`ItemID`),
  KEY `idx_transactions_date` (`TransactionDate`),
  CONSTRAINT `chk_transaction_type`
    CHECK (`TransactionType` IN ('Purchase', 'Usage', 'Return', 'Disposal')),
  CONSTRAINT `chk_transaction_quantity`
    CHECK (`Quantity` > 0),
  CONSTRAINT `fk_transactions_item`
    FOREIGN KEY (`ItemID`) REFERENCES `items` (`ItemID`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
  `OrderID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SupplierID` INT UNSIGNED NOT NULL,
  `OrderDate` DATE NOT NULL,
  `ExpectedDeliveryDate` DATE NULL,
  `Status` VARCHAR(30) NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`OrderID`),
  KEY `idx_orders_supplier` (`SupplierID`),
  KEY `idx_orders_status` (`Status`),
  CONSTRAINT `chk_order_status`
    CHECK (`Status` IN ('Pending', 'Shipped', 'Received', 'Cancelled')),
  CONSTRAINT `fk_orders_supplier`
    FOREIGN KEY (`SupplierID`) REFERENCES `suppliers` (`SupplierID`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orderitems` (
  `OrderItemID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `OrderID` INT UNSIGNED NOT NULL,
  `ItemID` INT UNSIGNED NOT NULL,
  `QuantityOrdered` INT UNSIGNED NOT NULL,
  `UnitPrice` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`OrderItemID`),
  KEY `idx_orderitems_order` (`OrderID`),
  KEY `idx_orderitems_item` (`ItemID`),
  CONSTRAINT `chk_order_quantity`
    CHECK (`QuantityOrdered` > 0),
  CONSTRAINT `chk_order_unit_price`
    CHECK (`UnitPrice` >= 0),
  CONSTRAINT `fk_orderitems_order`
    FOREIGN KEY (`OrderID`) REFERENCES `orders` (`OrderID`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_orderitems_item`
    FOREIGN KEY (`ItemID`) REFERENCES `items` (`ItemID`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `equipment` (
  `EquipmentID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `EquipmentName` VARCHAR(255) NOT NULL,
  `Description` TEXT NULL,
  `EquipmentCondition` VARCHAR(50) NULL,
  `Location` VARCHAR(255) NULL,
  `MaintenanceSchedule` DATE NULL,
  PRIMARY KEY (`EquipmentID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `equipmentmaintenance` (
  `MaintenanceID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `EquipmentID` INT UNSIGNED NOT NULL,
  `MaintenanceDate` DATE NOT NULL,
  `Description` TEXT NULL,
  `Cost` DECIMAL(12,2) NULL,
  `Technician` VARCHAR(255) NULL,
  PRIMARY KEY (`MaintenanceID`),
  KEY `idx_maintenance_equipment` (`EquipmentID`),
  KEY `idx_maintenance_date` (`MaintenanceDate`),
  CONSTRAINT `chk_maintenance_cost`
    CHECK (`Cost` IS NULL OR `Cost` >= 0),
  CONSTRAINT `fk_maintenance_equipment`
    FOREIGN KEY (`EquipmentID`) REFERENCES `equipment` (`EquipmentID`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `accesscontrol` (
  `AccessControlID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `UserID` INT UNSIGNED NOT NULL,
  `ItemID` INT UNSIGNED NULL,
  `AccessLevel` VARCHAR(20) NOT NULL,
  PRIMARY KEY (`AccessControlID`),
  KEY `idx_accesscontrol_user` (`UserID`),
  KEY `idx_accesscontrol_item` (`ItemID`),
  CONSTRAINT `chk_access_level`
    CHECK (`AccessLevel` IN ('No Access', 'Read-Only', 'Read-Write')),
  CONSTRAINT `fk_accesscontrol_user`
    FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_accesscontrol_item`
    FOREIGN KEY (`ItemID`) REFERENCES `items` (`ItemID`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
