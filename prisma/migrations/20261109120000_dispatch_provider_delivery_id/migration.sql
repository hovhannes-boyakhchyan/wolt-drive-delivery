-- AlterTable
ALTER TABLE "wolt_deliveries" RENAME COLUMN "dispatch_delivery_id" TO "dispatch_provider_delivery_id";

-- RenameIndex
ALTER INDEX "wolt_deliveries_dispatch_delivery_id_key" RENAME TO "wolt_deliveries_dispatch_provider_delivery_id_key";
