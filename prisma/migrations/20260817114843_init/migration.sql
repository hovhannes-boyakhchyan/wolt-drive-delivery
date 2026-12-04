-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "WoltIntegrationMode" AS ENUM ('VENUEFUL', 'VENUELESS');

-- CreateEnum
CREATE TYPE "WoltDeliveryStatus" AS ENUM ('PENDING', 'ACCEPTED', 'PICKUP_STARTED', 'PICKED_UP', 'DROPOFF_STARTED', 'DELIVERED', 'REJECTED', 'CANCELED', 'FAILED');

-- CreateTable
CREATE TABLE "wolt_merchant_configs" (
    "id" TEXT NOT NULL,
    "business_id" TEXT NOT NULL,
    "wolt_merchant_id" TEXT NOT NULL,
    "api_token" TEXT NOT NULL,
    "mode" "WoltIntegrationMode" NOT NULL DEFAULT 'VENUEFUL',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "wolt_merchant_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wolt_location_configs" (
    "id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "wolt_venue_id" TEXT,
    "merchant_config_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "wolt_location_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wolt_quotes" (
    "id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "wolt_venue_id" TEXT,
    "wolt_shipment_promise_id" TEXT,
    "fee" INTEGER NOT NULL,
    "valid_until" TIMESTAMPTZ(3),
    "raw_response" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wolt_quotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wolt_deliveries" (
    "id" TEXT NOT NULL,
    "dispatch_delivery_id" TEXT NOT NULL,
    "quote_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "wolt_venue_id" TEXT,
    "wolt_order_reference_id" TEXT,
    "tracking_url" TEXT,
    "status" "WoltDeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "pickup_eta" TIMESTAMPTZ(3),
    "dropoff_eta" TIMESTAMPTZ(3),
    "delivered_at" TIMESTAMPTZ(3),
    "status_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "wolt_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wolt_webhook_events" (
    "id" TEXT NOT NULL,
    "event_key" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "wolt_order_reference_id" TEXT,
    "payload" JSONB NOT NULL,
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMPTZ(3),

    CONSTRAINT "wolt_webhook_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outbox_events" (
    "id" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "key" TEXT NOT NULL DEFAULT '',
    "payload" JSONB NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "published_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outbox_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wolt_merchant_configs_business_id_key" ON "wolt_merchant_configs"("business_id");

-- CreateIndex
CREATE UNIQUE INDEX "wolt_location_configs_location_id_key" ON "wolt_location_configs"("location_id");

-- CreateIndex
CREATE UNIQUE INDEX "wolt_quotes_wolt_shipment_promise_id_key" ON "wolt_quotes"("wolt_shipment_promise_id");

-- CreateIndex
CREATE UNIQUE INDEX "wolt_deliveries_dispatch_delivery_id_key" ON "wolt_deliveries"("dispatch_delivery_id");

-- CreateIndex
CREATE UNIQUE INDEX "wolt_deliveries_wolt_order_reference_id_key" ON "wolt_deliveries"("wolt_order_reference_id");

-- CreateIndex
CREATE UNIQUE INDEX "wolt_webhook_events_event_key_key" ON "wolt_webhook_events"("event_key");

-- CreateIndex
CREATE INDEX "wolt_webhook_events_wolt_order_reference_id_idx" ON "wolt_webhook_events"("wolt_order_reference_id");

-- CreateIndex
CREATE INDEX "outbox_events_published_at_created_at_idx" ON "outbox_events"("published_at", "created_at");

-- AddForeignKey
ALTER TABLE "wolt_location_configs" ADD CONSTRAINT "wolt_location_configs_merchant_config_id_fkey" FOREIGN KEY ("merchant_config_id") REFERENCES "wolt_merchant_configs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wolt_deliveries" ADD CONSTRAINT "wolt_deliveries_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "wolt_quotes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

