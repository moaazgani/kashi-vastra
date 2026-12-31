-- Relax product details without removing or rewriting existing values.
ALTER TABLE "Product"
  ALTER COLUMN "description" DROP NOT NULL,
  ALTER COLUMN "category" DROP NOT NULL,
  ALTER COLUMN "color" DROP NOT NULL,
  ALTER COLUMN "image" DROP NOT NULL,
  ALTER COLUMN "fabric" DROP NOT NULL,
  ALTER COLUMN "weave" DROP NOT NULL,
  ALTER COLUMN "length" DROP NOT NULL,
  ALTER COLUMN "care" DROP NOT NULL,
  ALTER COLUMN "categoryId" DROP NOT NULL;
