BEGIN READ ONLY;

DO $$
DECLARE
    invalid_events bigint;
    invalid_reads bigint;
BEGIN
    SELECT count(*) INTO invalid_events
    FROM calendar_events AS event
    WHERE NOT EXISTS (
        SELECT 1 FROM organisation_memberships AS membership
        WHERE membership.id = event.created_by_membership_id
          AND membership.organisation_id = event.organisation_id
    );

    SELECT count(*) INTO invalid_reads
    FROM notification_reads AS receipt
    WHERE NOT EXISTS (
        SELECT 1 FROM organisation_memberships AS membership
        WHERE membership.id = receipt.membership_id
          AND membership.organisation_id = receipt.organisation_id
    );

    IF invalid_events <> 0 OR invalid_reads <> 0 THEN
        RAISE EXCEPTION 'Membership organisation preflight failed: % calendar events, % notification reads', invalid_events, invalid_reads;
    END IF;

    RAISE NOTICE 'Membership organisation preflight passed: 0 calendar events, 0 notification reads';
END $$;

COMMIT;
