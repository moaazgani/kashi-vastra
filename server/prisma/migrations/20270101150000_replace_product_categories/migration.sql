DO $$
DECLARE
  legacy_name TEXT;
  legacy_slug TEXT;
  new_name TEXT;
  new_slug TEXT;
  legacy_id UUID;
  new_id UUID;
BEGIN
  FOR legacy_name, legacy_slug, new_name, new_slug IN
    SELECT * FROM (VALUES
      ('Katan Silk', 'katan-silk', 'Pure katan', 'pure-katan'),
      ('Kora Organza', 'kora-organza', 'Organza(Kora)', 'organza(kora)')
    ) AS mappings(old_name, old_slug, target_name, target_slug)
  LOOP
    SELECT "id" INTO legacy_id
    FROM "Category"
    WHERE "name" = legacy_name OR "slug" = legacy_slug
    LIMIT 1;

    SELECT "id" INTO new_id
    FROM "Category"
    WHERE "name" = new_name OR "slug" = new_slug
    LIMIT 1;

    IF legacy_id IS NOT NULL AND new_id IS NULL THEN
      UPDATE "Category"
      SET "name" = new_name, "slug" = new_slug
      WHERE "id" = legacy_id;
      UPDATE "Product"
      SET "category" = new_name
      WHERE "categoryId" = legacy_id;
      new_id := legacy_id;
    ELSIF legacy_id IS NOT NULL AND legacy_id <> new_id THEN
      UPDATE "Product"
      SET "category" = new_name, "categoryId" = new_id
      WHERE "categoryId" = legacy_id;
      DELETE FROM "Category" WHERE "id" = legacy_id;
    END IF;

    UPDATE "Product"
    SET "category" = new_name,
        "categoryId" = COALESCE(new_id, "categoryId")
    WHERE "category" = legacy_name;
  END LOOP;
END $$;

UPDATE "Product"
SET "category" = NULL,
    "categoryId" = NULL
WHERE "category" = 'Bridal'
   OR "categoryId" IN (
     SELECT "id"
     FROM "Category"
     WHERE "name" = 'Bridal' OR "slug" = 'bridal'
   );

DELETE FROM "Category" WHERE "name" = 'Bridal' OR "slug" = 'bridal';
