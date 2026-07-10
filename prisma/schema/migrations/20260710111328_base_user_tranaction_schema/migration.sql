-- CreateEnum
CREATE TYPE "TransactionAPILogType" AS ENUM ('API', 'STATUS', 'WEBHOOK', 'REFUND');

-- CreateEnum
CREATE TYPE "PaymentPurpose" AS ENUM ('INVOICE_PAYMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentLinkSource" AS ENUM ('SYSTEM', 'API');

-- CreateEnum
CREATE TYPE "EntityType" AS ENUM ('INDIVIDUAL', 'BUSINESS');

-- CreateTable
CREATE TABLE "transactions" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "beneficiary_id" INTEGER,
    "connector_id" INTEGER NOT NULL,
    "provider_id" INTEGER NOT NULL,
    "wallet_id" BIGINT,
    "transaction_id" VARCHAR(30) NOT NULL,
    "first_name" VARCHAR(191) NOT NULL,
    "last_name" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "phone" TEXT,
    "amount" DECIMAL(30,18) NOT NULL DEFAULT 0.00,
    "currency" TEXT,
    "ip_address" VARCHAR(191),
    "status" SMALLINT NOT NULL,
    "message" VARCHAR(1000),
    "webhook_url" TEXT,
    "redirect_url" TEXT NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "email" VARCHAR(190) NOT NULL,
    "name" VARCHAR(190) NOT NULL,
    "password" VARCHAR(190),
    "is_blocked" BOOLEAN NOT NULL DEFAULT false,
    "unique_id" UUID NOT NULL,
    "profile_image" TEXT,
    "encryption_key" VARCHAR(35),
    "entity_type" "EntityType",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" UUID NOT NULL,
    "user_id" BIGINT NOT NULL,
    "device" TEXT NOT NULL,
    "os" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_payment_links" (
    "id" BIGSERIAL NOT NULL,
    "payment_link_id" VARCHAR(26) NOT NULL,
    "user_id" BIGINT NOT NULL,
    "payment_link" TEXT NOT NULL,
    "amount" DECIMAL(6,2),
    "currency" VARCHAR(5),
    "expiry_date" TIMESTAMP(3),
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "source" "PaymentLinkSource" NOT NULL DEFAULT 'SYSTEM',

    CONSTRAINT "user_payment_links_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "transactions_transaction_id_key" ON "transactions"("transaction_id");

-- CreateIndex
CREATE INDEX "transactions_user_id_idx" ON "transactions"("user_id");

-- CreateIndex
CREATE INDEX "transactions_status_idx" ON "transactions"("status");

-- CreateIndex
CREATE INDEX "transactions_created_at_idx" ON "transactions"("created_at");

-- CreateIndex
CREATE INDEX "transactions_transaction_date_idx" ON "transactions"("transaction_date");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_unique_id_key" ON "users"("unique_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_encryption_key_key" ON "users"("encryption_key");

-- CreateIndex
CREATE INDEX "user_sessions_user_id_idx" ON "user_sessions"("user_id");

-- CreateIndex
CREATE INDEX "user_sessions_created_at_idx" ON "user_sessions"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "user_payment_links_payment_link_id_key" ON "user_payment_links"("payment_link_id");

-- CreateIndex
CREATE INDEX "user_payment_links_user_id_idx" ON "user_payment_links"("user_id");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_payment_links" ADD CONSTRAINT "user_payment_links_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
