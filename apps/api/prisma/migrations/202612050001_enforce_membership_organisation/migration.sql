BEGIN;

CREATE UNIQUE INDEX "organisation_memberships_organisation_id_id_key"
    ON "organisation_memberships"("organisation_id", "id");

ALTER TABLE "calendar_events"
    ADD CONSTRAINT "calendar_events_organisation_id_created_by_membership_id_fkey"
    FOREIGN KEY ("organisation_id", "created_by_membership_id")
    REFERENCES "organisation_memberships"("organisation_id", "id")
    ON DELETE RESTRICT ON UPDATE RESTRICT,
    DROP CONSTRAINT "calendar_events_created_by_membership_id_fkey";

ALTER TABLE "notification_reads"
    ADD CONSTRAINT "notification_reads_organisation_id_membership_id_fkey"
    FOREIGN KEY ("organisation_id", "membership_id")
    REFERENCES "organisation_memberships"("organisation_id", "id")
    ON DELETE CASCADE ON UPDATE RESTRICT,
    DROP CONSTRAINT "notification_reads_membership_id_fkey";

COMMIT;
