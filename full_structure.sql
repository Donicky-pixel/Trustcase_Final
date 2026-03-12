


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "auth";


ALTER SCHEMA "auth" OWNER TO "supabase_admin";


CREATE SCHEMA IF NOT EXISTS "extensions";


ALTER SCHEMA "extensions" OWNER TO "postgres";


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE SCHEMA IF NOT EXISTS "storage";


ALTER SCHEMA "storage" OWNER TO "supabase_admin";


CREATE TYPE "auth"."aal_level" AS ENUM (
    'aal1',
    'aal2',
    'aal3'
);


ALTER TYPE "auth"."aal_level" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."code_challenge_method" AS ENUM (
    's256',
    'plain'
);


ALTER TYPE "auth"."code_challenge_method" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."factor_status" AS ENUM (
    'unverified',
    'verified'
);


ALTER TYPE "auth"."factor_status" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."factor_type" AS ENUM (
    'totp',
    'webauthn',
    'phone'
);


ALTER TYPE "auth"."factor_type" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."oauth_authorization_status" AS ENUM (
    'pending',
    'approved',
    'denied',
    'expired'
);


ALTER TYPE "auth"."oauth_authorization_status" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."oauth_client_type" AS ENUM (
    'public',
    'confidential'
);


ALTER TYPE "auth"."oauth_client_type" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."oauth_registration_type" AS ENUM (
    'dynamic',
    'manual'
);


ALTER TYPE "auth"."oauth_registration_type" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."oauth_response_type" AS ENUM (
    'code'
);


ALTER TYPE "auth"."oauth_response_type" OWNER TO "supabase_auth_admin";


CREATE TYPE "auth"."one_time_token_type" AS ENUM (
    'confirmation_token',
    'reauthentication_token',
    'recovery_token',
    'email_change_token_new',
    'email_change_token_current',
    'phone_change_token'
);


ALTER TYPE "auth"."one_time_token_type" OWNER TO "supabase_auth_admin";


CREATE TYPE "public"."budget_type_enum" AS ENUM (
    'fixed',
    'hourly'
);


ALTER TYPE "public"."budget_type_enum" OWNER TO "postgres";


CREATE TYPE "public"."change_request_status_enum" AS ENUM (
    'pending',
    'approved',
    'rejected',
    'withdrawn'
);


ALTER TYPE "public"."change_request_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."contract_status_enum" AS ENUM (
    'draft',
    'pending_signature',
    'active',
    'completed',
    'void'
);


ALTER TYPE "public"."contract_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."dispute_status_enum" AS ENUM (
    'negotiating',
    'platform_review',
    'arbitration',
    'resolved',
    'closed'
);


ALTER TYPE "public"."dispute_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."escrow_status_enum" AS ENUM (
    'pending',
    'funded',
    'released',
    'refunded'
);


ALTER TYPE "public"."escrow_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."identity_type_enum" AS ENUM (
    'client',
    'freelancer',
    'hybrid'
);


ALTER TYPE "public"."identity_type_enum" OWNER TO "postgres";


CREATE TYPE "public"."knowledge_category" AS ENUM (
    '入門指南',
    '發案流程',
    '接案流程',
    '金流相關',
    '爭議處理',
    '帳號設定'
);


ALTER TYPE "public"."knowledge_category" OWNER TO "postgres";


CREATE TYPE "public"."kyc_status_enum" AS ENUM (
    'unverified',
    'pending',
    'verified',
    'rejected',
    'expired'
);


ALTER TYPE "public"."kyc_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."learning_category" AS ENUM (
    '技術',
    '溝通',
    '接案技巧',
    '財務管理'
);


ALTER TYPE "public"."learning_category" OWNER TO "postgres";


CREATE TYPE "public"."mbti_dimension" AS ENUM (
    'EI',
    'SN',
    'TF',
    'JP'
);


ALTER TYPE "public"."mbti_dimension" OWNER TO "postgres";


CREATE TYPE "public"."mbti_type" AS ENUM (
    'INTJ',
    'INTP',
    'ENTJ',
    'ENTP',
    'INFJ',
    'INFP',
    'ENFJ',
    'ENFP',
    'ISTJ',
    'ISFJ',
    'ESTJ',
    'ESFJ',
    'ISTP',
    'ISFP',
    'ESTP',
    'ESFP'
);


ALTER TYPE "public"."mbti_type" OWNER TO "postgres";


CREATE TYPE "public"."milestone_status_enum" AS ENUM (
    'pending',
    'funded',
    'in_progress',
    'submitted',
    'revision_requested',
    'accepted',
    'released',
    'disputed',
    'cancelled'
);


ALTER TYPE "public"."milestone_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."notification_type_enum" AS ENUM (
    'system',
    'project',
    'milestone',
    'payment',
    'dispute',
    'message'
);


ALTER TYPE "public"."notification_type_enum" OWNER TO "postgres";


CREATE TYPE "public"."project_status_enum" AS ENUM (
    'draft',
    'published',
    'negotiating',
    'active',
    'completed',
    'cancelled',
    'disputed'
);


ALTER TYPE "public"."project_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."project_type_enum" AS ENUM (
    'web_development',
    'app_development',
    'ui_ux_design',
    'sql_design',
    'devops',
    'ai_ml',
    'other'
);


ALTER TYPE "public"."project_type_enum" OWNER TO "postgres";


CREATE TYPE "public"."quote_status_enum" AS ENUM (
    'draft',
    'submitted',
    'viewed',
    'shortlisted',
    'accepted',
    'rejected',
    'withdrawn'
);


ALTER TYPE "public"."quote_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."skill_category_enum" AS ENUM (
    'professional_role',
    'language',
    'framework_tools',
    'specialization',
    'domain',
    'framework'
);


ALTER TYPE "public"."skill_category_enum" OWNER TO "postgres";


CREATE TYPE "public"."system_role_enum" AS ENUM (
    'admin',
    'user'
);


ALTER TYPE "public"."system_role_enum" OWNER TO "postgres";


CREATE TYPE "public"."team_role_enum" AS ENUM (
    'owner',
    'admin',
    'member'
);


ALTER TYPE "public"."team_role_enum" OWNER TO "postgres";


CREATE TYPE "public"."team_type_enum" AS ENUM (
    'studio',
    'company',
    'community'
);


ALTER TYPE "public"."team_type_enum" OWNER TO "postgres";


CREATE TYPE "storage"."buckettype" AS ENUM (
    'STANDARD',
    'ANALYTICS',
    'VECTOR'
);


ALTER TYPE "storage"."buckettype" OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "auth"."email"() RETURNS "text"
    LANGUAGE "sql" STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text
$$;


ALTER FUNCTION "auth"."email"() OWNER TO "supabase_auth_admin";


COMMENT ON FUNCTION "auth"."email"() IS 'Deprecated. Use auth.jwt() -> ''email'' instead.';



CREATE OR REPLACE FUNCTION "auth"."jwt"() RETURNS "jsonb"
    LANGUAGE "sql" STABLE
    AS $$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$$;


ALTER FUNCTION "auth"."jwt"() OWNER TO "supabase_auth_admin";


CREATE OR REPLACE FUNCTION "auth"."role"() RETURNS "text"
    LANGUAGE "sql" STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;


ALTER FUNCTION "auth"."role"() OWNER TO "supabase_auth_admin";


COMMENT ON FUNCTION "auth"."role"() IS 'Deprecated. Use auth.jwt() -> ''role'' instead.';



CREATE OR REPLACE FUNCTION "auth"."uid"() RETURNS "uuid"
    LANGUAGE "sql" STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;


ALTER FUNCTION "auth"."uid"() OWNER TO "supabase_auth_admin";


COMMENT ON FUNCTION "auth"."uid"() IS 'Deprecated. Use auth.jwt() -> ''sub'' instead.';



CREATE OR REPLACE FUNCTION "extensions"."grant_pg_cron_access"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF EXISTS (
    SELECT
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_cron'
  )
  THEN
    grant usage on schema cron to postgres with grant option;

    alter default privileges in schema cron grant all on tables to postgres with grant option;
    alter default privileges in schema cron grant all on functions to postgres with grant option;
    alter default privileges in schema cron grant all on sequences to postgres with grant option;

    alter default privileges for user supabase_admin in schema cron grant all
        on sequences to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on tables to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on functions to postgres with grant option;

    grant all privileges on all tables in schema cron to postgres with grant option;
    revoke all on table cron.job from postgres;
    grant select on table cron.job to postgres with grant option;
  END IF;
END;
$$;


ALTER FUNCTION "extensions"."grant_pg_cron_access"() OWNER TO "supabase_admin";


COMMENT ON FUNCTION "extensions"."grant_pg_cron_access"() IS 'Grants access to pg_cron';



CREATE OR REPLACE FUNCTION "extensions"."grant_pg_graphql_access"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $_$
DECLARE
    func_is_graphql_resolve bool;
BEGIN
    func_is_graphql_resolve = (
        SELECT n.proname = 'resolve'
        FROM pg_event_trigger_ddl_commands() AS ev
        LEFT JOIN pg_catalog.pg_proc AS n
        ON ev.objid = n.oid
    );

    IF func_is_graphql_resolve
    THEN
        -- Update public wrapper to pass all arguments through to the pg_graphql resolve func
        DROP FUNCTION IF EXISTS graphql_public.graphql;
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language sql
        as $$
            select graphql.resolve(
                query := query,
                variables := coalesce(variables, '{}'),
                "operationName" := "operationName",
                extensions := extensions
            );
        $$;

        -- This hook executes when `graphql.resolve` is created. That is not necessarily the last
        -- function in the extension so we need to grant permissions on existing entities AND
        -- update default permissions to any others that are created after `graphql.resolve`
        grant usage on schema graphql to postgres, anon, authenticated, service_role;
        grant select on all tables in schema graphql to postgres, anon, authenticated, service_role;
        grant execute on all functions in schema graphql to postgres, anon, authenticated, service_role;
        grant all on all sequences in schema graphql to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on tables to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on functions to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on sequences to postgres, anon, authenticated, service_role;

        -- Allow postgres role to allow granting usage on graphql and graphql_public schemas to custom roles
        grant usage on schema graphql_public to postgres with grant option;
        grant usage on schema graphql to postgres with grant option;
    END IF;

END;
$_$;


ALTER FUNCTION "extensions"."grant_pg_graphql_access"() OWNER TO "supabase_admin";


COMMENT ON FUNCTION "extensions"."grant_pg_graphql_access"() IS 'Grants access to pg_graphql';



CREATE OR REPLACE FUNCTION "extensions"."grant_pg_net_access"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_net'
  )
  THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_roles
      WHERE rolname = 'supabase_functions_admin'
    )
    THEN
      CREATE USER supabase_functions_admin NOINHERIT CREATEROLE LOGIN NOREPLICATION;
    END IF;

    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;

    IF EXISTS (
      SELECT FROM pg_extension
      WHERE extname = 'pg_net'
      -- all versions in use on existing projects as of 2025-02-20
      -- version 0.12.0 onwards don't need these applied
      AND extversion IN ('0.2', '0.6', '0.7', '0.7.1', '0.8', '0.10.0', '0.11.0')
    ) THEN
      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;

      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;

      REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
      REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;

      GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
      GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
    END IF;
  END IF;
END;
$$;


ALTER FUNCTION "extensions"."grant_pg_net_access"() OWNER TO "supabase_admin";


COMMENT ON FUNCTION "extensions"."grant_pg_net_access"() IS 'Grants access to pg_net';



CREATE OR REPLACE FUNCTION "extensions"."pgrst_ddl_watch"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands()
  LOOP
    IF cmd.command_tag IN (
      'CREATE SCHEMA', 'ALTER SCHEMA'
    , 'CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE'
    , 'CREATE FOREIGN TABLE', 'ALTER FOREIGN TABLE'
    , 'CREATE VIEW', 'ALTER VIEW'
    , 'CREATE MATERIALIZED VIEW', 'ALTER MATERIALIZED VIEW'
    , 'CREATE FUNCTION', 'ALTER FUNCTION'
    , 'CREATE TRIGGER'
    , 'CREATE TYPE', 'ALTER TYPE'
    , 'CREATE RULE'
    , 'COMMENT'
    )
    -- don't notify in case of CREATE TEMP table or other objects created on pg_temp
    AND cmd.schema_name is distinct from 'pg_temp'
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION "extensions"."pgrst_ddl_watch"() OWNER TO "supabase_admin";


CREATE OR REPLACE FUNCTION "extensions"."pgrst_drop_watch"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  obj record;
BEGIN
  FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
  LOOP
    IF obj.object_type IN (
      'schema'
    , 'table'
    , 'foreign table'
    , 'view'
    , 'materialized view'
    , 'function'
    , 'trigger'
    , 'type'
    , 'rule'
    )
    AND obj.is_temporary IS false -- no pg_temp objects
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION "extensions"."pgrst_drop_watch"() OWNER TO "supabase_admin";


CREATE OR REPLACE FUNCTION "extensions"."set_graphql_placeholder"() RETURNS "event_trigger"
    LANGUAGE "plpgsql"
    AS $_$
    DECLARE
    graphql_is_dropped bool;
    BEGIN
    graphql_is_dropped = (
        SELECT ev.schema_name = 'graphql_public'
        FROM pg_event_trigger_dropped_objects() AS ev
        WHERE ev.schema_name = 'graphql_public'
    );

    IF graphql_is_dropped
    THEN
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language plpgsql
        as $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;
    END IF;

    END;
$_$;


ALTER FUNCTION "extensions"."set_graphql_placeholder"() OWNER TO "supabase_admin";


COMMENT ON FUNCTION "extensions"."set_graphql_placeholder"() IS 'Reintroduces placeholder function for graphql_public.graphql';



CREATE OR REPLACE FUNCTION "public"."accept_quote"("p_quote_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_project_id UUID;
  v_freelancer_id UUID;
  v_team_id UUID;
  v_amount NUMERIC(12,2);
  v_status quote_status_enum;
BEGIN
  SELECT project_id, freelancer_id, team_id, full_project_amount, status
    INTO v_project_id, v_freelancer_id, v_team_id, v_amount, v_status
  FROM quotes
  WHERE id = p_quote_id;

  IF v_project_id IS NULL THEN
    RAISE EXCEPTION 'quote not found';
  END IF;

  IF v_status NOT IN ('submitted','shortlisted','viewed') THEN
    RAISE EXCEPTION 'quote status not acceptable: %', v_status;
  END IF;

  -- lock project row to prevent concurrent accepts
  PERFORM 1 FROM projects WHERE id = v_project_id FOR UPDATE;

  UPDATE quotes
  SET status = 'accepted', responded_at = NOW()
  WHERE id = p_quote_id;

  UPDATE quotes
  SET status = 'rejected', responded_at = NOW()
  WHERE project_id = v_project_id
    AND id <> p_quote_id
    AND status IN ('submitted','shortlisted','viewed');

  UPDATE projects
  SET freelancer_id = v_freelancer_id,
      team_id = v_team_id,
      status = 'active',
      total_amount = COALESCE(v_amount, total_amount),
      accepted_quote_id = p_quote_id,
      updated_at = NOW()
  WHERE id = v_project_id;
END;
$$;


ALTER FUNCTION "public"."accept_quote"("p_quote_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."audit_all_contract_signatures"() RETURNS TABLE("contract_id" "uuid", "project_id" "uuid", "status" "public"."contract_status_enum", "total_signatures" bigint, "valid_signatures" bigint, "invalid_signatures" bigint, "result_status" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.project_id,
    c.status,
    COUNT(cs.id) AS total_signatures,
    COUNT(cs.id) FILTER (WHERE cs.doc_hash = c.final_doc_hash) AS valid_signatures,
    COUNT(cs.id) FILTER (WHERE cs.doc_hash IS DISTINCT FROM c.final_doc_hash) AS invalid_signatures,
    CASE
      WHEN COUNT(cs.id) FILTER (WHERE cs.doc_hash IS DISTINCT FROM c.final_doc_hash) > 0
        THEN 'ALERT: Invalid signatures detected'
      WHEN c.final_doc_hash IS NULL
        THEN 'WARNING: No hash'
      ELSE 'OK'
    END AS result_status
  FROM contracts c
  LEFT JOIN contract_signatures cs ON cs.contract_id = c.id
  WHERE c.status IN ('active', 'completed')
  GROUP BY c.id, c.project_id, c.status, c.final_doc_hash;
END;
$$;


ALTER FUNCTION "public"."audit_all_contract_signatures"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."audit_all_contract_signatures"() IS 'Batch verify all contract signatures. Returns contracts with invalid signatures or missing hashes.';



CREATE OR REPLACE FUNCTION "public"."backfill_missing_hashes"() RETURNS TABLE("table_name" "text", "records_updated" bigint)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_contracts_updated BIGINT;
  v_specs_updated BIGINT;
BEGIN
  -- 補 contracts
  UPDATE contracts
  SET final_doc_hash = encode(
    digest(
      COALESCE(content_md, '') || '|' ||
      COALESCE(title, '') || '|' ||
      version::text || '|' ||
      project_id::text,
      'sha256'
    ),
    'hex'
  )
  WHERE final_doc_hash IS NULL
    AND status IN ('active', 'completed', 'pending_signature');

  GET DIAGNOSTICS v_contracts_updated = ROW_COUNT;

  -- 補 specs
  UPDATE specs
  SET content_hash = encode(
    digest(
      COALESCE(content_md, '') || '|' ||
      COALESCE(raw_data::text, '{}') || '|' ||
      version::text || '|' ||
      project_id::text,
      'sha256'
    ),
    'hex'
  )
  WHERE content_hash IS NULL;

  GET DIAGNOSTICS v_specs_updated = ROW_COUNT;

  RETURN QUERY
  SELECT 'contracts'::TEXT, v_contracts_updated
  UNION ALL
  SELECT 'specs'::TEXT, v_specs_updated;
END;
$$;


ALTER FUNCTION "public"."backfill_missing_hashes"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."backfill_missing_hashes"() IS 'ONE-TIME USE: Backfill hashes for existing contracts/specs. Should be dropped after migration.';



CREATE OR REPLACE FUNCTION "public"."create_notification_settings_for_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$BEGIN
  INSERT INTO public.notification_settings (
    user_id, 
    email_new_message, 
    email_new_bid, 
    email_payment, 
    email_daily_digest, 
    desktop_notifications, 
    sound_enabled
  )
  VALUES (
    new.id, -- 這裡的 id 是來自 users 表的新資料
    true,   -- email_new_message 預設開啟
    true,   -- email_new_bid 預設開啟
    true,   -- email_payment 預設開啟
    false,  -- email_daily_digest 預設關閉 (妳要的 False)
    true,   -- desktop_notifications 預設開啟
    true    -- sound_enabled 預設開啟
  );
  RETURN NEW;
END;$$;


ALTER FUNCTION "public"."create_notification_settings_for_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."find_missing_hashes"() RETURNS TABLE("table_name" "text", "record_id" "uuid", "issue" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
BEGIN
  -- contracts without hash (active/completed)
  RETURN QUERY
  SELECT
    'contracts'::TEXT,
    id,
    'Active/completed contract missing final_doc_hash'::TEXT
  FROM contracts
  WHERE status IN ('active', 'completed')
    AND final_doc_hash IS NULL;

  -- specs without hash
  RETURN QUERY
  SELECT
    'specs'::TEXT,
    id,
    'Spec missing content_hash'::TEXT
  FROM specs
  WHERE content_hash IS NULL;

  -- deliverables without hash (via attachment)
  RETURN QUERY
  SELECT
    'deliverables'::TEXT,
    d.id,
    'Deliverable missing sha256 (no attachment or attachment has no hash)'::TEXT
  FROM deliverables d
  LEFT JOIN attachments a ON a.id = d.attachment_id
  WHERE a.sha256 IS NULL;
END;
$$;


ALTER FUNCTION "public"."find_missing_hashes"() OWNER TO "postgres";


COMMENT ON FUNCTION "public"."find_missing_hashes"() IS 'Find all records that should have hashes but dont (contracts, specs, deliverables).';



CREATE OR REPLACE FUNCTION "public"."forbid_audit_logs_mutation"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only';
END;
$$;


ALTER FUNCTION "public"."forbid_audit_logs_mutation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."requesting_clerk_id"() RETURNS "text"
    LANGUAGE "sql" STABLE
    AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::text;
$$;


ALTER FUNCTION "public"."requesting_clerk_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."requesting_user_id"() RETURNS "text"
    LANGUAGE "sql" STABLE
    AS $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::text;
$$;


ALTER FUNCTION "public"."requesting_user_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."requesting_user_uuid"() RETURNS "uuid"
    LANGUAGE "sql" STABLE
    AS $$
  SELECT id FROM public.users WHERE clerk_user_id = public.requesting_clerk_id() LIMIT 1;
$$;


ALTER FUNCTION "public"."requesting_user_uuid"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_next_version INTEGER;
  v_new_spec_id UUID;
  v_ok BOOLEAN;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- participant check (client/freelancer/team member)
  SELECT TRUE INTO v_ok
  FROM projects pr
  WHERE pr.id = p_project_id
    AND (
      pr.client_id = v_actor
      OR pr.freelancer_id = v_actor
      OR pr.team_id IN (
        SELECT tm.team_id FROM team_members tm
        WHERE tm.user_id = v_actor AND tm.is_active = TRUE
      )
    );

  IF v_ok IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  -- deactivate old active specs
  UPDATE specs
  SET is_active = FALSE
  WHERE project_id = p_project_id AND is_active = TRUE;

  -- next version
  SELECT COALESCE(MAX(version), 0) + 1
    INTO v_next_version
  FROM specs
  WHERE project_id = p_project_id;

  -- insert new spec (hash computed by trigger)
  INSERT INTO specs (
    project_id, version, content_md, raw_data, created_by, is_active, created_at
  ) VALUES (
    p_project_id, v_next_version, p_content_md, COALESCE(p_raw_data, '{}'::jsonb),
    v_actor, TRUE, NOW()
  )
  RETURNING id INTO v_new_spec_id;

  -- audit
  INSERT INTO audit_logs(project_id, actor_user_id, action, details, created_at)
  VALUES (
    p_project_id, v_actor, 'spec_version_created',
    jsonb_build_object('spec_id', v_new_spec_id, 'version', v_next_version),
    NOW()
  );

  RETURN v_new_spec_id;
END;
$$;


ALTER FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") IS 'Create new active spec version (RPC-only). Deactivates old active spec, inserts new, computes hash, writes audit.';



CREATE OR REPLACE FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_spec_hash TEXT;
  v_consensus_id UUID;
  v_ok BOOLEAN;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- actor must be participant
  SELECT TRUE INTO v_ok
  FROM projects pr
  WHERE pr.id = p_project_id
    AND (
      pr.client_id = v_actor
      OR pr.freelancer_id = v_actor
      OR pr.team_id IN (
        SELECT tm.team_id FROM team_members tm
        WHERE tm.user_id = v_actor AND tm.is_active = TRUE
      )
    );
  IF v_ok IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  -- confirmer must also be participant of same project
  SELECT TRUE INTO v_ok
  FROM projects pr
  WHERE pr.id = p_project_id
    AND (
      pr.client_id = p_confirmer_id
      OR pr.freelancer_id = p_confirmer_id
      OR pr.team_id IN (
        SELECT tm.team_id FROM team_members tm
        WHERE tm.user_id = p_confirmer_id AND tm.is_active = TRUE
      )
    );
  IF v_ok IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Confirmer not a participant';
  END IF;

  -- load spec hash
  SELECT s.content_hash INTO v_spec_hash
  FROM specs s
  WHERE s.id = p_spec_id AND s.project_id = p_project_id;

  IF v_spec_hash IS NULL THEN
    RAISE EXCEPTION 'Spec does not have content_hash (or not found)';
  END IF;

  INSERT INTO consensus_records (
    project_id,
    milestone_id,
    consensus_type,
    initiator_id,
    confirmer_id,
    content_hash,
    details,
    created_at
  ) VALUES (
    p_project_id,
    NULL,
    'spec_approval',
    v_actor,
    p_confirmer_id,
    v_spec_hash,
    jsonb_build_object('spec_id', p_spec_id),
    NOW()
  )
  RETURNING id INTO v_consensus_id;

  INSERT INTO audit_logs(project_id, actor_user_id, action, details, created_at)
  VALUES (
    p_project_id,
    v_actor,
    'spec_consensus_created',
    jsonb_build_object('consensus_id', v_consensus_id, 'spec_id', p_spec_id, 'spec_hash', v_spec_hash),
    NOW()
  );

  RETURN v_consensus_id;
END;
$$;


ALTER FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") IS 'RPC-only: create consensus record bound to specs.content_hash for tamper-evident approvals.';



CREATE OR REPLACE FUNCTION "public"."rpc_sign_contract"("p_contract_id" "uuid", "p_signature_method" "text" DEFAULT 'electronic'::"text") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_signature_id UUID;
  v_project_id UUID;
  v_contract_hash TEXT;
  v_ok BOOLEAN;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT c.project_id, c.final_doc_hash
    INTO v_project_id, v_contract_hash
  FROM contracts c
  WHERE c.id = p_contract_id;

  IF v_project_id IS NULL THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;

  SELECT TRUE INTO v_ok
  FROM projects p
  WHERE p.id = v_project_id
    AND (
      p.client_id = v_actor
      OR p.freelancer_id = v_actor
      OR p.team_id IN (
        SELECT tm.team_id FROM team_members tm
        WHERE tm.user_id = v_actor AND tm.is_active = TRUE
      )
    );

  IF v_ok IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Not authorized to sign this contract';
  END IF;

  IF EXISTS (
    SELECT 1 FROM contract_signatures
    WHERE contract_id = p_contract_id AND user_id = v_actor
  ) THEN
    RAISE EXCEPTION 'Already signed this contract';
  END IF;

  IF v_contract_hash IS NULL THEN
    RAISE EXCEPTION 'Contract does not have final_doc_hash - cannot sign';
  END IF;

  INSERT INTO contract_signatures (
    contract_id,
    user_id,
    signature_method,
    signature_ip,
    signature_hash,
    signature_data,
    signed_at
  ) VALUES (
    p_contract_id,
    v_actor,
    p_signature_method,
    NULL, -- 不依賴 inet_client_addr()
    encode(digest(v_contract_hash || '|' || v_actor::text || '|' || NOW()::text, 'sha256'), 'hex'),
    jsonb_build_object(
      'doc_hash', v_contract_hash,
      'method', p_signature_method,
      'signed_at', NOW()
    ),
    NOW()
  )
  RETURNING id INTO v_signature_id;

  INSERT INTO audit_logs (
    project_id,
    actor_user_id,
    action,
    details,
    created_at
  ) VALUES (
    v_project_id,
    v_actor,
    'contract_signed',
    jsonb_build_object(
      'contract_id', p_contract_id,
      'signature_id', v_signature_id,
      'doc_hash', v_contract_hash
    ),
    NOW()
  );

  RETURN v_signature_id;
END;
$$;


ALTER FUNCTION "public"."rpc_sign_contract"("p_contract_id" "uuid", "p_signature_method" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text" DEFAULT NULL::"text") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $_$
DECLARE
  v_actor UUID := auth.uid();
  v_attachment_id UUID;
  v_deliverable_id UUID;
  v_next_version INTEGER;
  v_project_id UUID;
  v_ok BOOLEAN;
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_sha256 IS NULL OR p_sha256 !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid SHA256 format';
  END IF;

  -- get project_id and permission check: actor must be freelancer or active team member for that milestone's project
  SELECT pr.id, pr.id
    INTO v_project_id, v_project_id
  FROM milestones m
  JOIN projects pr ON pr.id = m.project_id
  WHERE m.id = p_milestone_id;

  IF v_project_id IS NULL THEN
    RAISE EXCEPTION 'Milestone not found';
  END IF;

  SELECT TRUE INTO v_ok
  FROM milestones m
  JOIN projects pr ON pr.id = m.project_id
  WHERE m.id = p_milestone_id
    AND (
      pr.freelancer_id = v_actor
      OR pr.team_id IN (
        SELECT tm.team_id FROM team_members tm
        WHERE tm.user_id = v_actor AND tm.is_active = TRUE
      )
    );

  IF v_ok IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'User not authorized to submit deliverable';
  END IF;

  -- create attachment
  INSERT INTO attachments (
    attachable_type,
    attachable_id,
    uploaded_by,
    filename,
    original_filename,
    file_size,
    mime_type,
    storage_path,
    storage_provider,
    sha256,
    virus_scanned,
    created_at
  ) VALUES (
    'deliverable',
    p_milestone_id,
    v_actor,
    p_filename,
    p_filename,
    p_file_size,
    p_mime_type,
    p_storage_path,
    's3',
    p_sha256,
    FALSE,
    NOW()
  )
  RETURNING id INTO v_attachment_id;

  -- next deliverable version
  SELECT COALESCE(MAX(version), 0) + 1
    INTO v_next_version
  FROM deliverables
  WHERE milestone_id = p_milestone_id;

  -- insert deliverable (is_latest handled by your existing trigger)
  INSERT INTO deliverables (
    milestone_id,
    submitted_by,
    version,
    type,
    url,
    filename,
    file_size,
    description,
    attachment_id,
    created_at
  ) VALUES (
    p_milestone_id,
    v_actor,
    v_next_version,
    p_mime_type,
    p_storage_path,
    p_filename,
    p_file_size,
    p_description,
    v_attachment_id,
    NOW()
  )
  RETURNING id INTO v_deliverable_id;

  -- audit
  INSERT INTO audit_logs(project_id, actor_user_id, action, details, created_at)
  VALUES (
    v_project_id,
    v_actor,
    'deliverable_uploaded',
    jsonb_build_object(
      'milestone_id', p_milestone_id,
      'deliverable_id', v_deliverable_id,
      'attachment_id', v_attachment_id,
      'sha256', p_sha256,
      'version', v_next_version
    ),
    NOW()
  );

  RETURN v_deliverable_id;
END;
$_$;


ALTER FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text") IS 'RPC-only deliverable upload: writes attachments.sha256 + deliverables row + audit. sha256 must be computed by trusted backend.';



CREATE OR REPLACE FUNCTION "public"."trg_contracts_auto_hash"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.status IN ('pending_signature', 'active')
     AND NEW.final_doc_hash IS NULL THEN
    NEW.final_doc_hash := encode(
      digest(
        COALESCE(NEW.content_md, '') || '|' ||
        COALESCE(NEW.title, '') || '|' ||
        NEW.version::text || '|' ||
        NEW.project_id::text,
        'sha256'
      ),
      'hex'
    );
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_contracts_auto_hash"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_forbid_active_spec_mutation"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF OLD.is_active = TRUE THEN
    IF NEW.content_md IS DISTINCT FROM OLD.content_md
       OR NEW.raw_data  IS DISTINCT FROM OLD.raw_data THEN
      RAISE EXCEPTION 'Cannot modify active spec. Create a new version instead.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_forbid_active_spec_mutation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_forbid_finalized_contract_mutation"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF OLD.status IN ('pending_signature', 'active', 'completed') THEN
    IF NEW.content_md IS DISTINCT FROM OLD.content_md THEN
      RAISE EXCEPTION 'Cannot modify content of finalized contract (status: %)', OLD.status;
    END IF;

    IF NEW.final_doc_hash IS DISTINCT FROM OLD.final_doc_hash THEN
      RAISE EXCEPTION 'Cannot modify final_doc_hash of finalized contract';
    END IF;

    IF NEW.version IS DISTINCT FROM OLD.version THEN
      RAISE EXCEPTION 'Cannot modify version of finalized contract';
    END IF;

    IF NEW.project_id IS DISTINCT FROM OLD.project_id THEN
      RAISE EXCEPTION 'Cannot modify project_id of finalized contract';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_forbid_finalized_contract_mutation"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_signature_record_contract_hash"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_hash TEXT;
BEGIN
  SELECT c.final_doc_hash INTO v_hash
  FROM contracts c
  WHERE c.id = NEW.contract_id;

  IF v_hash IS NULL THEN
    RAISE EXCEPTION 'Cannot sign contract without final_doc_hash';
  END IF;

  NEW.doc_hash := v_hash;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_signature_record_contract_hash"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_specs_auto_hash"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.content_hash := encode(
    digest(
      COALESCE(NEW.content_md, '') || '|' ||
      COALESCE(NEW.raw_data::text, '{}') || '|' ||
      NEW.version::text || '|' ||
      NEW.project_id::text,
      'sha256'
    ),
    'hex'
  );
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_specs_auto_hash"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_audit_log_hash"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  last_hash TEXT;
BEGIN
  SELECT curr_hash INTO last_hash
  FROM audit_logs
  ORDER BY id DESC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF last_hash IS NULL THEN
    last_hash := repeat('0', 64);
  END IF;

  NEW.prev_hash := last_hash;
  NEW.curr_hash := encode(
    digest(
      last_hash || NEW.action || NEW.created_at::text || COALESCE(NEW.actor_user_id::text,''),
      'sha256'
    ),
    'hex'
  );

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_audit_log_hash"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_calculate_poc_discount"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.days_to_convert <= 7 THEN
    NEW.discount_percent := 100;
  ELSIF NEW.days_to_convert <= 30 THEN
    NEW.discount_percent := 80;
  ELSIF NEW.days_to_convert <= 90 THEN
    NEW.discount_percent := 50;
  ELSE
    NEW.discount_percent := 0;
  END IF;

  NEW.discount_amount := NEW.poc_amount * NEW.discount_percent / 100;
  NEW.net_payable := NEW.full_project_amount - NEW.discount_amount;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_calculate_poc_discount"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_check_milestone_weights"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  total_weight INTEGER;
BEGIN
  SELECT COALESCE(SUM(weight), 0) INTO total_weight
  FROM milestones
  WHERE project_id = NEW.project_id
    AND (TG_OP = 'INSERT' OR id <> NEW.id);

  IF (total_weight + NEW.weight) > 100 THEN
    RAISE EXCEPTION 'Total milestone weight cannot exceed 100%% (current: %, adding: %)',
      total_weight, NEW.weight;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_check_milestone_weights"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_check_suspicious_login"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  last_login RECORD;
BEGIN
  SELECT ip_address, country, device_type
  INTO last_login
  FROM user_login_logs
  WHERE user_id = NEW.user_id
  ORDER BY login_at DESC
  LIMIT 1;

  IF last_login IS NOT NULL THEN
    IF NEW.ip_address IS DISTINCT FROM last_login.ip_address
       AND NEW.country IS DISTINCT FROM last_login.country THEN
      NEW.is_suspicious := TRUE;
      NEW.suspicious_reason := 'Different country and IP from last login';
    ELSIF NEW.device_type IS DISTINCT FROM last_login.device_type THEN
      NEW.is_suspicious := TRUE;
      NEW.suspicious_reason := 'Different device type from last login';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_check_suspicious_login"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_deliverables_set_latest"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  UPDATE deliverables
    SET is_latest = FALSE
  WHERE milestone_id = NEW.milestone_id
    AND is_latest = TRUE;

  NEW.is_latest = TRUE;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_deliverables_set_latest"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_ensure_hybrid_identity"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  UPDATE users
  SET identity_type = 'hybrid'
  WHERE id = NEW.client_id
    AND identity_type = 'freelancer';
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_ensure_hybrid_identity"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_update_freelancer_kpi"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.total_milestones = 0 THEN
    NEW.on_time_rate := 0;
    NEW.first_pass_rate := 0;
    NEW.rework_rate := 0;
  ELSE
    NEW.on_time_rate := NEW.on_time_milestones::NUMERIC / NEW.total_milestones;
    NEW.first_pass_rate := NEW.first_pass_milestones::NUMERIC / NEW.total_milestones;
    NEW.rework_rate := NEW.rework_milestones::NUMERIC / NEW.total_milestones;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trigger_update_freelancer_kpi"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_update_skill_counts"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE skills SET user_count = user_count + 1 WHERE id = NEW.skill_id;
  ELSE
    UPDATE skills SET user_count = GREATEST(user_count - 1, 0) WHERE id = OLD.skill_id;
  END IF;
  RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."trigger_update_skill_counts"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_update_team_member_count"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP IN ('INSERT','UPDATE') THEN
    UPDATE teams
    SET member_count = (
      SELECT COUNT(*) FROM team_members WHERE team_id = NEW.team_id AND is_active = TRUE
    )
    WHERE id = NEW.team_id;
  ELSE
    UPDATE teams
    SET member_count = (
      SELECT COUNT(*) FROM team_members WHERE team_id = OLD.team_id AND is_active = TRUE
    )
    WHERE id = OLD.team_id;
  END IF;
  RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."trigger_update_team_member_count"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_user_profile"("p_display_name" "text", "p_bio" "text", "p_avatar_url" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE users
  SET 
    display_name = COALESCE(p_display_name, display_name),
    bio = COALESCE(p_bio, bio),
    avatar_url = COALESCE(p_avatar_url, avatar_url)
    -- 注意：這裡故意不包含 system_role 或 kyc_status，防止被竄改
  WHERE id = auth.uid();
END;
$$;


ALTER FUNCTION "public"."update_user_profile"("p_display_name" "text", "p_bio" "text", "p_avatar_url" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."verify_contract_signatures"("p_contract_id" "uuid") RETURNS TABLE("signature_id" "uuid", "user_id" "uuid", "signed_at" timestamp with time zone, "doc_hash" "text", "is_valid" boolean, "reason" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    cs.id,
    cs.user_id,
    cs.signed_at,
    cs.doc_hash,
    (cs.doc_hash = c.final_doc_hash) AS is_valid,
    CASE
      WHEN cs.doc_hash = c.final_doc_hash THEN 'Valid'
      WHEN cs.doc_hash IS NULL THEN 'Missing hash'
      ELSE 'Hash mismatch - contract may have been modified'
    END AS reason
  FROM contract_signatures cs
  JOIN contracts c ON c.id = cs.contract_id
  WHERE cs.contract_id = p_contract_id;
END;
$$;


ALTER FUNCTION "public"."verify_contract_signatures"("p_contract_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."verify_deliverable_hash"("p_deliverable_id" "uuid") RETURNS TABLE("deliverable_id" "uuid", "attachment_id" "uuid", "stored_hash" "text", "filename" "text", "storage_path" "text", "has_hash" boolean, "message" "text")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'pg_catalog'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.attachment_id,
    a.sha256,
    d.filename,
    a.storage_path,
    (a.sha256 IS NOT NULL) AS has_hash,
    CASE
      WHEN a.sha256 IS NOT NULL THEN 'Hash available - verify against file bytes in trusted backend'
      ELSE 'Warning: No hash stored'
    END AS message
  FROM deliverables d
  LEFT JOIN attachments a ON a.id = d.attachment_id
  WHERE d.id = p_deliverable_id;
END;
$$;


ALTER FUNCTION "public"."verify_deliverable_hash"("p_deliverable_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "storage"."can_insert_object"("bucketid" "text", "name" "text", "owner" "uuid", "metadata" "jsonb") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  INSERT INTO "storage"."objects" ("bucket_id", "name", "owner", "metadata") VALUES (bucketid, name, owner, metadata);
  -- hack to rollback the successful insert
  RAISE sqlstate 'PT200' using
  message = 'ROLLBACK',
  detail = 'rollback successful insert';
END
$$;


ALTER FUNCTION "storage"."can_insert_object"("bucketid" "text", "name" "text", "owner" "uuid", "metadata" "jsonb") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."delete_leaf_prefixes"("bucket_ids" "text"[], "names" "text"[]) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_rows_deleted integer;
BEGIN
    LOOP
        WITH candidates AS (
            SELECT DISTINCT
                t.bucket_id,
                unnest(storage.get_prefixes(t.name)) AS name
            FROM unnest(bucket_ids, names) AS t(bucket_id, name)
        ),
        uniq AS (
             SELECT
                 bucket_id,
                 name,
                 storage.get_level(name) AS level
             FROM candidates
             WHERE name <> ''
             GROUP BY bucket_id, name
        ),
        leaf AS (
             SELECT
                 p.bucket_id,
                 p.name,
                 p.level
             FROM storage.prefixes AS p
                  JOIN uniq AS u
                       ON u.bucket_id = p.bucket_id
                           AND u.name = p.name
                           AND u.level = p.level
             WHERE NOT EXISTS (
                 SELECT 1
                 FROM storage.objects AS o
                 WHERE o.bucket_id = p.bucket_id
                   AND o.level = p.level + 1
                   AND o.name COLLATE "C" LIKE p.name || '/%'
             )
             AND NOT EXISTS (
                 SELECT 1
                 FROM storage.prefixes AS c
                 WHERE c.bucket_id = p.bucket_id
                   AND c.level = p.level + 1
                   AND c.name COLLATE "C" LIKE p.name || '/%'
             )
        )
        DELETE
        FROM storage.prefixes AS p
            USING leaf AS l
        WHERE p.bucket_id = l.bucket_id
          AND p.name = l.name
          AND p.level = l.level;

        GET DIAGNOSTICS v_rows_deleted = ROW_COUNT;
        EXIT WHEN v_rows_deleted = 0;
    END LOOP;
END;
$$;


ALTER FUNCTION "storage"."delete_leaf_prefixes"("bucket_ids" "text"[], "names" "text"[]) OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."enforce_bucket_name_length"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
    if length(new.name) > 100 then
        raise exception 'bucket name "%" is too long (% characters). Max is 100.', new.name, length(new.name);
    end if;
    return new;
end;
$$;


ALTER FUNCTION "storage"."enforce_bucket_name_length"() OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."extension"("name" "text") RETURNS "text"
    LANGUAGE "plpgsql" IMMUTABLE
    AS $$
DECLARE
    _parts text[];
    _filename text;
BEGIN
    SELECT string_to_array(name, '/') INTO _parts;
    SELECT _parts[array_length(_parts,1)] INTO _filename;
    RETURN reverse(split_part(reverse(_filename), '.', 1));
END
$$;


ALTER FUNCTION "storage"."extension"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."filename"("name" "text") RETURNS "text"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
_parts text[];
BEGIN
	select string_to_array(name, '/') into _parts;
	return _parts[array_length(_parts,1)];
END
$$;


ALTER FUNCTION "storage"."filename"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."foldername"("name" "text") RETURNS "text"[]
    LANGUAGE "plpgsql" IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Return everything except the last segment
    RETURN _parts[1 : array_length(_parts,1) - 1];
END
$$;


ALTER FUNCTION "storage"."foldername"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."get_common_prefix"("p_key" "text", "p_prefix" "text", "p_delimiter" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE
    AS $$
SELECT CASE
    WHEN position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1)) > 0
    THEN left(p_key, length(p_prefix) + position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1)))
    ELSE NULL
END;
$$;


ALTER FUNCTION "storage"."get_common_prefix"("p_key" "text", "p_prefix" "text", "p_delimiter" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."get_level"("name" "text") RETURNS integer
    LANGUAGE "sql" IMMUTABLE STRICT
    AS $$
SELECT array_length(string_to_array("name", '/'), 1);
$$;


ALTER FUNCTION "storage"."get_level"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."get_prefix"("name" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE STRICT
    AS $_$
SELECT
    CASE WHEN strpos("name", '/') > 0 THEN
             regexp_replace("name", '[\/]{1}[^\/]+\/?$', '')
         ELSE
             ''
        END;
$_$;


ALTER FUNCTION "storage"."get_prefix"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."get_prefixes"("name" "text") RETURNS "text"[]
    LANGUAGE "plpgsql" IMMUTABLE STRICT
    AS $$
DECLARE
    parts text[];
    prefixes text[];
    prefix text;
BEGIN
    -- Split the name into parts by '/'
    parts := string_to_array("name", '/');
    prefixes := '{}';

    -- Construct the prefixes, stopping one level below the last part
    FOR i IN 1..array_length(parts, 1) - 1 LOOP
            prefix := array_to_string(parts[1:i], '/');
            prefixes := array_append(prefixes, prefix);
    END LOOP;

    RETURN prefixes;
END;
$$;


ALTER FUNCTION "storage"."get_prefixes"("name" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."get_size_by_bucket"() RETURNS TABLE("size" bigint, "bucket_id" "text")
    LANGUAGE "plpgsql" STABLE
    AS $$
BEGIN
    return query
        select sum((metadata->>'size')::bigint) as size, obj.bucket_id
        from "storage".objects as obj
        group by obj.bucket_id;
END
$$;


ALTER FUNCTION "storage"."get_size_by_bucket"() OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."list_multipart_uploads_with_delimiter"("bucket_id" "text", "prefix_param" "text", "delimiter_param" "text", "max_keys" integer DEFAULT 100, "next_key_token" "text" DEFAULT ''::"text", "next_upload_token" "text" DEFAULT ''::"text") RETURNS TABLE("key" "text", "id" "text", "created_at" timestamp with time zone)
    LANGUAGE "plpgsql"
    AS $_$
BEGIN
    RETURN QUERY EXECUTE
        'SELECT DISTINCT ON(key COLLATE "C") * from (
            SELECT
                CASE
                    WHEN position($2 IN substring(key from length($1) + 1)) > 0 THEN
                        substring(key from 1 for length($1) + position($2 IN substring(key from length($1) + 1)))
                    ELSE
                        key
                END AS key, id, created_at
            FROM
                storage.s3_multipart_uploads
            WHERE
                bucket_id = $5 AND
                key ILIKE $1 || ''%'' AND
                CASE
                    WHEN $4 != '''' AND $6 = '''' THEN
                        CASE
                            WHEN position($2 IN substring(key from length($1) + 1)) > 0 THEN
                                substring(key from 1 for length($1) + position($2 IN substring(key from length($1) + 1))) COLLATE "C" > $4
                            ELSE
                                key COLLATE "C" > $4
                            END
                    ELSE
                        true
                END AND
                CASE
                    WHEN $6 != '''' THEN
                        id COLLATE "C" > $6
                    ELSE
                        true
                    END
            ORDER BY
                key COLLATE "C" ASC, created_at ASC) as e order by key COLLATE "C" LIMIT $3'
        USING prefix_param, delimiter_param, max_keys, next_key_token, bucket_id, next_upload_token;
END;
$_$;


ALTER FUNCTION "storage"."list_multipart_uploads_with_delimiter"("bucket_id" "text", "prefix_param" "text", "delimiter_param" "text", "max_keys" integer, "next_key_token" "text", "next_upload_token" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."list_objects_with_delimiter"("_bucket_id" "text", "prefix_param" "text", "delimiter_param" "text", "max_keys" integer DEFAULT 100, "start_after" "text" DEFAULT ''::"text", "next_token" "text" DEFAULT ''::"text", "sort_order" "text" DEFAULT 'asc'::"text") RETURNS TABLE("name" "text", "id" "uuid", "metadata" "jsonb", "updated_at" timestamp with time zone, "created_at" timestamp with time zone, "last_accessed_at" timestamp with time zone)
    LANGUAGE "plpgsql" STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;

    -- Configuration
    v_is_asc BOOLEAN;
    v_prefix TEXT;
    v_start TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;

    -- Seek state
    v_next_seek TEXT;
    v_count INT := 0;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;

BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_is_asc := lower(coalesce(sort_order, 'asc')) = 'asc';
    v_prefix := coalesce(prefix_param, '');
    v_start := CASE WHEN coalesce(next_token, '') <> '' THEN next_token ELSE coalesce(start_after, '') END;
    v_file_batch_size := LEAST(GREATEST(max_keys * 2, 100), 1000);

    -- Calculate upper bound for prefix filtering (bytewise, using COLLATE "C")
    IF v_prefix = '' THEN
        v_upper_bound := NULL;
    ELSIF right(v_prefix, 1) = delimiter_param THEN
        v_upper_bound := left(v_prefix, -1) || chr(ascii(delimiter_param) + 1);
    ELSE
        v_upper_bound := left(v_prefix, -1) || chr(ascii(right(v_prefix, 1)) + 1);
    END IF;

    -- Build batch query (dynamic SQL - called infrequently, amortized over many rows)
    IF v_is_asc THEN
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND o.name COLLATE "C" >= $2 ' ||
                'AND o.name COLLATE "C" < $3 ORDER BY o.name COLLATE "C" ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND o.name COLLATE "C" >= $2 ' ||
                'ORDER BY o.name COLLATE "C" ASC LIMIT $4';
        END IF;
    ELSE
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND o.name COLLATE "C" < $2 ' ||
                'AND o.name COLLATE "C" >= $3 ORDER BY o.name COLLATE "C" DESC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND o.name COLLATE "C" < $2 ' ||
                'ORDER BY o.name COLLATE "C" DESC LIMIT $4';
        END IF;
    END IF;

    -- ========================================================================
    -- SEEK INITIALIZATION: Determine starting position
    -- ========================================================================
    IF v_start = '' THEN
        IF v_is_asc THEN
            v_next_seek := v_prefix;
        ELSE
            -- DESC without cursor: find the last item in range
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_next_seek FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" >= v_prefix AND o.name COLLATE "C" < v_upper_bound
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            ELSIF v_prefix <> '' THEN
                SELECT o.name INTO v_next_seek FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" >= v_prefix
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_next_seek FROM storage.objects o
                WHERE o.bucket_id = _bucket_id
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            END IF;

            IF v_next_seek IS NOT NULL THEN
                v_next_seek := v_next_seek || delimiter_param;
            ELSE
                RETURN;
            END IF;
        END IF;
    ELSE
        -- Cursor provided: determine if it refers to a folder or leaf
        IF EXISTS (
            SELECT 1 FROM storage.objects o
            WHERE o.bucket_id = _bucket_id
              AND o.name COLLATE "C" LIKE v_start || delimiter_param || '%'
            LIMIT 1
        ) THEN
            -- Cursor refers to a folder
            IF v_is_asc THEN
                v_next_seek := v_start || chr(ascii(delimiter_param) + 1);
            ELSE
                v_next_seek := v_start || delimiter_param;
            END IF;
        ELSE
            -- Cursor refers to a leaf object
            IF v_is_asc THEN
                v_next_seek := v_start || delimiter_param;
            ELSE
                v_next_seek := v_start;
            END IF;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= max_keys;

        -- STEP 1: PEEK using STATIC SQL (plan cached, very fast)
        IF v_is_asc THEN
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" >= v_next_seek AND o.name COLLATE "C" < v_upper_bound
                ORDER BY o.name COLLATE "C" ASC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" >= v_next_seek
                ORDER BY o.name COLLATE "C" ASC LIMIT 1;
            END IF;
        ELSE
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek AND o.name COLLATE "C" >= v_prefix
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            ELSIF v_prefix <> '' THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek AND o.name COLLATE "C" >= v_prefix
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek
                ORDER BY o.name COLLATE "C" DESC LIMIT 1;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(v_peek_name, v_prefix, delimiter_param);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Emit and skip to next folder (no heap access needed)
            name := rtrim(v_common_prefix, delimiter_param);
            id := NULL;
            updated_at := NULL;
            created_at := NULL;
            last_accessed_at := NULL;
            metadata := NULL;
            RETURN NEXT;
            v_count := v_count + 1;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := left(v_common_prefix, -1) || chr(ascii(delimiter_param) + 1);
            ELSE
                v_next_seek := v_common_prefix;
            END IF;
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE v_batch_query USING _bucket_id, v_next_seek,
                CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END, v_file_batch_size
            LOOP
                v_common_prefix := storage.get_common_prefix(v_current.name, v_prefix, delimiter_param);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it
                    v_next_seek := v_current.name;
                    EXIT;
                END IF;

                -- Emit file
                name := v_current.name;
                id := v_current.id;
                updated_at := v_current.updated_at;
                created_at := v_current.created_at;
                last_accessed_at := v_current.last_accessed_at;
                metadata := v_current.metadata;
                RETURN NEXT;
                v_count := v_count + 1;

                -- Advance seek past this file
                IF v_is_asc THEN
                    v_next_seek := v_current.name || delimiter_param;
                ELSE
                    v_next_seek := v_current.name;
                END IF;

                EXIT WHEN v_count >= max_keys;
            END LOOP;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION "storage"."list_objects_with_delimiter"("_bucket_id" "text", "prefix_param" "text", "delimiter_param" "text", "max_keys" integer, "start_after" "text", "next_token" "text", "sort_order" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."operation"() RETURNS "text"
    LANGUAGE "plpgsql" STABLE
    AS $$
BEGIN
    RETURN current_setting('storage.operation', true);
END;
$$;


ALTER FUNCTION "storage"."operation"() OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."protect_delete"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    -- Check if storage.allow_delete_query is set to 'true'
    IF COALESCE(current_setting('storage.allow_delete_query', true), 'false') != 'true' THEN
        RAISE EXCEPTION 'Direct deletion from storage tables is not allowed. Use the Storage API instead.'
            USING HINT = 'This prevents accidental data loss from orphaned objects.',
                  ERRCODE = '42501';
    END IF;
    RETURN NULL;
END;
$$;


ALTER FUNCTION "storage"."protect_delete"() OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."search"("prefix" "text", "bucketname" "text", "limits" integer DEFAULT 100, "levels" integer DEFAULT 1, "offsets" integer DEFAULT 0, "search" "text" DEFAULT ''::"text", "sortcolumn" "text" DEFAULT 'name'::"text", "sortorder" "text" DEFAULT 'asc'::"text") RETURNS TABLE("name" "text", "id" "uuid", "updated_at" timestamp with time zone, "created_at" timestamp with time zone, "last_accessed_at" timestamp with time zone, "metadata" "jsonb")
    LANGUAGE "plpgsql" STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;
    v_delimiter CONSTANT TEXT := '/';

    -- Configuration
    v_limit INT;
    v_prefix TEXT;
    v_prefix_lower TEXT;
    v_is_asc BOOLEAN;
    v_order_by TEXT;
    v_sort_order TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;

    -- Seek state
    v_next_seek TEXT;
    v_count INT := 0;
    v_skipped INT := 0;
BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_limit := LEAST(coalesce(limits, 100), 1500);
    v_prefix := coalesce(prefix, '') || coalesce(search, '');
    v_prefix_lower := lower(v_prefix);
    v_is_asc := lower(coalesce(sortorder, 'asc')) = 'asc';
    v_file_batch_size := LEAST(GREATEST(v_limit * 2, 100), 1000);

    -- Validate sort column
    CASE lower(coalesce(sortcolumn, 'name'))
        WHEN 'name' THEN v_order_by := 'name';
        WHEN 'updated_at' THEN v_order_by := 'updated_at';
        WHEN 'created_at' THEN v_order_by := 'created_at';
        WHEN 'last_accessed_at' THEN v_order_by := 'last_accessed_at';
        ELSE v_order_by := 'name';
    END CASE;

    v_sort_order := CASE WHEN v_is_asc THEN 'asc' ELSE 'desc' END;

    -- ========================================================================
    -- NON-NAME SORTING: Use path_tokens approach (unchanged)
    -- ========================================================================
    IF v_order_by != 'name' THEN
        RETURN QUERY EXECUTE format(
            $sql$
            WITH folders AS (
                SELECT path_tokens[$1] AS folder
                FROM storage.objects
                WHERE objects.name ILIKE $2 || '%%'
                  AND bucket_id = $3
                  AND array_length(objects.path_tokens, 1) <> $1
                GROUP BY folder
                ORDER BY folder %s
            )
            (SELECT folder AS "name",
                   NULL::uuid AS id,
                   NULL::timestamptz AS updated_at,
                   NULL::timestamptz AS created_at,
                   NULL::timestamptz AS last_accessed_at,
                   NULL::jsonb AS metadata FROM folders)
            UNION ALL
            (SELECT path_tokens[$1] AS "name",
                   id, updated_at, created_at, last_accessed_at, metadata
             FROM storage.objects
             WHERE objects.name ILIKE $2 || '%%'
               AND bucket_id = $3
               AND array_length(objects.path_tokens, 1) = $1
             ORDER BY %I %s)
            LIMIT $4 OFFSET $5
            $sql$, v_sort_order, v_order_by, v_sort_order
        ) USING levels, v_prefix, bucketname, v_limit, offsets;
        RETURN;
    END IF;

    -- ========================================================================
    -- NAME SORTING: Hybrid skip-scan with batch optimization
    -- ========================================================================

    -- Calculate upper bound for prefix filtering
    IF v_prefix_lower = '' THEN
        v_upper_bound := NULL;
    ELSIF right(v_prefix_lower, 1) = v_delimiter THEN
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(v_delimiter) + 1);
    ELSE
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(right(v_prefix_lower, 1)) + 1);
    END IF;

    -- Build batch query (dynamic SQL - called infrequently, amortized over many rows)
    IF v_is_asc THEN
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" >= $2 ' ||
                'AND lower(o.name) COLLATE "C" < $3 ORDER BY lower(o.name) COLLATE "C" ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" >= $2 ' ||
                'ORDER BY lower(o.name) COLLATE "C" ASC LIMIT $4';
        END IF;
    ELSE
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2 ' ||
                'AND lower(o.name) COLLATE "C" >= $3 ORDER BY lower(o.name) COLLATE "C" DESC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata ' ||
                'FROM storage.objects o WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2 ' ||
                'ORDER BY lower(o.name) COLLATE "C" DESC LIMIT $4';
        END IF;
    END IF;

    -- Initialize seek position
    IF v_is_asc THEN
        v_next_seek := v_prefix_lower;
    ELSE
        -- DESC: find the last item in range first (static SQL)
        IF v_upper_bound IS NOT NULL THEN
            SELECT o.name INTO v_peek_name FROM storage.objects o
            WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_prefix_lower AND lower(o.name) COLLATE "C" < v_upper_bound
            ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
        ELSIF v_prefix_lower <> '' THEN
            SELECT o.name INTO v_peek_name FROM storage.objects o
            WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_prefix_lower
            ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
        ELSE
            SELECT o.name INTO v_peek_name FROM storage.objects o
            WHERE o.bucket_id = bucketname
            ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
        END IF;

        IF v_peek_name IS NOT NULL THEN
            v_next_seek := lower(v_peek_name) || v_delimiter;
        ELSE
            RETURN;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= v_limit;

        -- STEP 1: PEEK using STATIC SQL (plan cached, very fast)
        IF v_is_asc THEN
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            END IF;
        ELSE
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSIF v_prefix_lower <> '' THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(lower(v_peek_name), v_prefix_lower, v_delimiter);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Handle offset, emit if needed, skip to next folder
            IF v_skipped < offsets THEN
                v_skipped := v_skipped + 1;
            ELSE
                name := split_part(rtrim(storage.get_common_prefix(v_peek_name, v_prefix, v_delimiter), v_delimiter), v_delimiter, levels);
                id := NULL;
                updated_at := NULL;
                created_at := NULL;
                last_accessed_at := NULL;
                metadata := NULL;
                RETURN NEXT;
                v_count := v_count + 1;
            END IF;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := lower(left(v_common_prefix, -1)) || chr(ascii(v_delimiter) + 1);
            ELSE
                v_next_seek := lower(v_common_prefix);
            END IF;
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix_lower is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE v_batch_query
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END, v_file_batch_size
            LOOP
                v_common_prefix := storage.get_common_prefix(lower(v_current.name), v_prefix_lower, v_delimiter);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it
                    v_next_seek := lower(v_current.name);
                    EXIT;
                END IF;

                -- Handle offset skipping
                IF v_skipped < offsets THEN
                    v_skipped := v_skipped + 1;
                ELSE
                    -- Emit file
                    name := split_part(v_current.name, v_delimiter, levels);
                    id := v_current.id;
                    updated_at := v_current.updated_at;
                    created_at := v_current.created_at;
                    last_accessed_at := v_current.last_accessed_at;
                    metadata := v_current.metadata;
                    RETURN NEXT;
                    v_count := v_count + 1;
                END IF;

                -- Advance seek past this file
                IF v_is_asc THEN
                    v_next_seek := lower(v_current.name) || v_delimiter;
                ELSE
                    v_next_seek := lower(v_current.name);
                END IF;

                EXIT WHEN v_count >= v_limit;
            END LOOP;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION "storage"."search"("prefix" "text", "bucketname" "text", "limits" integer, "levels" integer, "offsets" integer, "search" "text", "sortcolumn" "text", "sortorder" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."search_by_timestamp"("p_prefix" "text", "p_bucket_id" "text", "p_limit" integer, "p_level" integer, "p_start_after" "text", "p_sort_order" "text", "p_sort_column" "text", "p_sort_column_after" "text") RETURNS TABLE("key" "text", "name" "text", "id" "uuid", "updated_at" timestamp with time zone, "created_at" timestamp with time zone, "last_accessed_at" timestamp with time zone, "metadata" "jsonb")
    LANGUAGE "plpgsql" STABLE
    AS $_$
DECLARE
    v_cursor_op text;
    v_query text;
    v_prefix text;
BEGIN
    v_prefix := coalesce(p_prefix, '');

    IF p_sort_order = 'asc' THEN
        v_cursor_op := '>';
    ELSE
        v_cursor_op := '<';
    END IF;

    v_query := format($sql$
        WITH raw_objects AS (
            SELECT
                o.name AS obj_name,
                o.id AS obj_id,
                o.updated_at AS obj_updated_at,
                o.created_at AS obj_created_at,
                o.last_accessed_at AS obj_last_accessed_at,
                o.metadata AS obj_metadata,
                storage.get_common_prefix(o.name, $1, '/') AS common_prefix
            FROM storage.objects o
            WHERE o.bucket_id = $2
              AND o.name COLLATE "C" LIKE $1 || '%%'
        ),
        -- Aggregate common prefixes (folders)
        -- Both created_at and updated_at use MIN(obj_created_at) to match the old prefixes table behavior
        aggregated_prefixes AS (
            SELECT
                rtrim(common_prefix, '/') AS name,
                NULL::uuid AS id,
                MIN(obj_created_at) AS updated_at,
                MIN(obj_created_at) AS created_at,
                NULL::timestamptz AS last_accessed_at,
                NULL::jsonb AS metadata,
                TRUE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NOT NULL
            GROUP BY common_prefix
        ),
        leaf_objects AS (
            SELECT
                obj_name AS name,
                obj_id AS id,
                obj_updated_at AS updated_at,
                obj_created_at AS created_at,
                obj_last_accessed_at AS last_accessed_at,
                obj_metadata AS metadata,
                FALSE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NULL
        ),
        combined AS (
            SELECT * FROM aggregated_prefixes
            UNION ALL
            SELECT * FROM leaf_objects
        ),
        filtered AS (
            SELECT *
            FROM combined
            WHERE (
                $5 = ''
                OR ROW(
                    date_trunc('milliseconds', %I),
                    name COLLATE "C"
                ) %s ROW(
                    COALESCE(NULLIF($6, '')::timestamptz, 'epoch'::timestamptz),
                    $5
                )
            )
        )
        SELECT
            split_part(name, '/', $3) AS key,
            name,
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata
        FROM filtered
        ORDER BY
            COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz) %s,
            name COLLATE "C" %s
        LIMIT $4
    $sql$,
        p_sort_column,
        v_cursor_op,
        p_sort_column,
        p_sort_order,
        p_sort_order
    );

    RETURN QUERY EXECUTE v_query
    USING v_prefix, p_bucket_id, p_level, p_limit, p_start_after, p_sort_column_after;
END;
$_$;


ALTER FUNCTION "storage"."search_by_timestamp"("p_prefix" "text", "p_bucket_id" "text", "p_limit" integer, "p_level" integer, "p_start_after" "text", "p_sort_order" "text", "p_sort_column" "text", "p_sort_column_after" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."search_legacy_v1"("prefix" "text", "bucketname" "text", "limits" integer DEFAULT 100, "levels" integer DEFAULT 1, "offsets" integer DEFAULT 0, "search" "text" DEFAULT ''::"text", "sortcolumn" "text" DEFAULT 'name'::"text", "sortorder" "text" DEFAULT 'asc'::"text") RETURNS TABLE("name" "text", "id" "uuid", "updated_at" timestamp with time zone, "created_at" timestamp with time zone, "last_accessed_at" timestamp with time zone, "metadata" "jsonb")
    LANGUAGE "plpgsql" STABLE
    AS $_$
declare
    v_order_by text;
    v_sort_order text;
begin
    case
        when sortcolumn = 'name' then
            v_order_by = 'name';
        when sortcolumn = 'updated_at' then
            v_order_by = 'updated_at';
        when sortcolumn = 'created_at' then
            v_order_by = 'created_at';
        when sortcolumn = 'last_accessed_at' then
            v_order_by = 'last_accessed_at';
        else
            v_order_by = 'name';
        end case;

    case
        when sortorder = 'asc' then
            v_sort_order = 'asc';
        when sortorder = 'desc' then
            v_sort_order = 'desc';
        else
            v_sort_order = 'asc';
        end case;

    v_order_by = v_order_by || ' ' || v_sort_order;

    return query execute
        'with folders as (
           select path_tokens[$1] as folder
           from storage.objects
             where objects.name ilike $2 || $3 || ''%''
               and bucket_id = $4
               and array_length(objects.path_tokens, 1) <> $1
           group by folder
           order by folder ' || v_sort_order || '
     )
     (select folder as "name",
            null as id,
            null as updated_at,
            null as created_at,
            null as last_accessed_at,
            null as metadata from folders)
     union all
     (select path_tokens[$1] as "name",
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata
     from storage.objects
     where objects.name ilike $2 || $3 || ''%''
       and bucket_id = $4
       and array_length(objects.path_tokens, 1) = $1
     order by ' || v_order_by || ')
     limit $5
     offset $6' using levels, prefix, search, bucketname, limits, offsets;
end;
$_$;


ALTER FUNCTION "storage"."search_legacy_v1"("prefix" "text", "bucketname" "text", "limits" integer, "levels" integer, "offsets" integer, "search" "text", "sortcolumn" "text", "sortorder" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."search_v2"("prefix" "text", "bucket_name" "text", "limits" integer DEFAULT 100, "levels" integer DEFAULT 1, "start_after" "text" DEFAULT ''::"text", "sort_order" "text" DEFAULT 'asc'::"text", "sort_column" "text" DEFAULT 'name'::"text", "sort_column_after" "text" DEFAULT ''::"text") RETURNS TABLE("key" "text", "name" "text", "id" "uuid", "updated_at" timestamp with time zone, "created_at" timestamp with time zone, "last_accessed_at" timestamp with time zone, "metadata" "jsonb")
    LANGUAGE "plpgsql" STABLE
    AS $$
DECLARE
    v_sort_col text;
    v_sort_ord text;
    v_limit int;
BEGIN
    -- Cap limit to maximum of 1500 records
    v_limit := LEAST(coalesce(limits, 100), 1500);

    -- Validate and normalize sort_order
    v_sort_ord := lower(coalesce(sort_order, 'asc'));
    IF v_sort_ord NOT IN ('asc', 'desc') THEN
        v_sort_ord := 'asc';
    END IF;

    -- Validate and normalize sort_column
    v_sort_col := lower(coalesce(sort_column, 'name'));
    IF v_sort_col NOT IN ('name', 'updated_at', 'created_at') THEN
        v_sort_col := 'name';
    END IF;

    -- Route to appropriate implementation
    IF v_sort_col = 'name' THEN
        -- Use list_objects_with_delimiter for name sorting (most efficient: O(k * log n))
        RETURN QUERY
        SELECT
            split_part(l.name, '/', levels) AS key,
            l.name AS name,
            l.id,
            l.updated_at,
            l.created_at,
            l.last_accessed_at,
            l.metadata
        FROM storage.list_objects_with_delimiter(
            bucket_name,
            coalesce(prefix, ''),
            '/',
            v_limit,
            start_after,
            '',
            v_sort_ord
        ) l;
    ELSE
        -- Use aggregation approach for timestamp sorting
        -- Not efficient for large datasets but supports correct pagination
        RETURN QUERY SELECT * FROM storage.search_by_timestamp(
            prefix, bucket_name, v_limit, levels, start_after,
            v_sort_ord, v_sort_col, sort_column_after
        );
    END IF;
END;
$$;


ALTER FUNCTION "storage"."search_v2"("prefix" "text", "bucket_name" "text", "limits" integer, "levels" integer, "start_after" "text", "sort_order" "text", "sort_column" "text", "sort_column_after" "text") OWNER TO "supabase_storage_admin";


CREATE OR REPLACE FUNCTION "storage"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$;


ALTER FUNCTION "storage"."update_updated_at_column"() OWNER TO "supabase_storage_admin";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "auth"."audit_log_entries" (
    "instance_id" "uuid",
    "id" "uuid" NOT NULL,
    "payload" json,
    "created_at" timestamp with time zone,
    "ip_address" character varying(64) DEFAULT ''::character varying NOT NULL
);


ALTER TABLE "auth"."audit_log_entries" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."audit_log_entries" IS 'Auth: Audit trail for user actions.';



CREATE TABLE IF NOT EXISTS "auth"."custom_oauth_providers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "provider_type" "text" NOT NULL,
    "identifier" "text" NOT NULL,
    "name" "text" NOT NULL,
    "client_id" "text" NOT NULL,
    "client_secret" "text" NOT NULL,
    "acceptable_client_ids" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "scopes" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "pkce_enabled" boolean DEFAULT true NOT NULL,
    "attribute_mapping" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "authorization_params" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "enabled" boolean DEFAULT true NOT NULL,
    "email_optional" boolean DEFAULT false NOT NULL,
    "issuer" "text",
    "discovery_url" "text",
    "skip_nonce_check" boolean DEFAULT false NOT NULL,
    "cached_discovery" "jsonb",
    "discovery_cached_at" timestamp with time zone,
    "authorization_url" "text",
    "token_url" "text",
    "userinfo_url" "text",
    "jwks_uri" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "custom_oauth_providers_authorization_url_https" CHECK ((("authorization_url" IS NULL) OR ("authorization_url" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_authorization_url_length" CHECK ((("authorization_url" IS NULL) OR ("char_length"("authorization_url") <= 2048))),
    CONSTRAINT "custom_oauth_providers_client_id_length" CHECK ((("char_length"("client_id") >= 1) AND ("char_length"("client_id") <= 512))),
    CONSTRAINT "custom_oauth_providers_discovery_url_length" CHECK ((("discovery_url" IS NULL) OR ("char_length"("discovery_url") <= 2048))),
    CONSTRAINT "custom_oauth_providers_identifier_format" CHECK (("identifier" ~ '^[a-z0-9][a-z0-9:-]{0,48}[a-z0-9]$'::"text")),
    CONSTRAINT "custom_oauth_providers_issuer_length" CHECK ((("issuer" IS NULL) OR (("char_length"("issuer") >= 1) AND ("char_length"("issuer") <= 2048)))),
    CONSTRAINT "custom_oauth_providers_jwks_uri_https" CHECK ((("jwks_uri" IS NULL) OR ("jwks_uri" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_jwks_uri_length" CHECK ((("jwks_uri" IS NULL) OR ("char_length"("jwks_uri") <= 2048))),
    CONSTRAINT "custom_oauth_providers_name_length" CHECK ((("char_length"("name") >= 1) AND ("char_length"("name") <= 100))),
    CONSTRAINT "custom_oauth_providers_oauth2_requires_endpoints" CHECK ((("provider_type" <> 'oauth2'::"text") OR (("authorization_url" IS NOT NULL) AND ("token_url" IS NOT NULL) AND ("userinfo_url" IS NOT NULL)))),
    CONSTRAINT "custom_oauth_providers_oidc_discovery_url_https" CHECK ((("provider_type" <> 'oidc'::"text") OR ("discovery_url" IS NULL) OR ("discovery_url" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_oidc_issuer_https" CHECK ((("provider_type" <> 'oidc'::"text") OR ("issuer" IS NULL) OR ("issuer" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_oidc_requires_issuer" CHECK ((("provider_type" <> 'oidc'::"text") OR ("issuer" IS NOT NULL))),
    CONSTRAINT "custom_oauth_providers_provider_type_check" CHECK (("provider_type" = ANY (ARRAY['oauth2'::"text", 'oidc'::"text"]))),
    CONSTRAINT "custom_oauth_providers_token_url_https" CHECK ((("token_url" IS NULL) OR ("token_url" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_token_url_length" CHECK ((("token_url" IS NULL) OR ("char_length"("token_url") <= 2048))),
    CONSTRAINT "custom_oauth_providers_userinfo_url_https" CHECK ((("userinfo_url" IS NULL) OR ("userinfo_url" ~~ 'https://%'::"text"))),
    CONSTRAINT "custom_oauth_providers_userinfo_url_length" CHECK ((("userinfo_url" IS NULL) OR ("char_length"("userinfo_url") <= 2048)))
);


ALTER TABLE "auth"."custom_oauth_providers" OWNER TO "supabase_auth_admin";


CREATE TABLE IF NOT EXISTS "auth"."flow_state" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid",
    "auth_code" "text",
    "code_challenge_method" "auth"."code_challenge_method",
    "code_challenge" "text",
    "provider_type" "text" NOT NULL,
    "provider_access_token" "text",
    "provider_refresh_token" "text",
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "authentication_method" "text" NOT NULL,
    "auth_code_issued_at" timestamp with time zone,
    "invite_token" "text",
    "referrer" "text",
    "oauth_client_state_id" "uuid",
    "linking_target_id" "uuid",
    "email_optional" boolean DEFAULT false NOT NULL
);


ALTER TABLE "auth"."flow_state" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."flow_state" IS 'Stores metadata for all OAuth/SSO login flows';



CREATE TABLE IF NOT EXISTS "auth"."identities" (
    "provider_id" "text" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "identity_data" "jsonb" NOT NULL,
    "provider" "text" NOT NULL,
    "last_sign_in_at" timestamp with time zone,
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "email" "text" GENERATED ALWAYS AS ("lower"(("identity_data" ->> 'email'::"text"))) STORED,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL
);


ALTER TABLE "auth"."identities" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."identities" IS 'Auth: Stores identities associated to a user.';



COMMENT ON COLUMN "auth"."identities"."email" IS 'Auth: Email is a generated column that references the optional email property in the identity_data';



CREATE TABLE IF NOT EXISTS "auth"."instances" (
    "id" "uuid" NOT NULL,
    "uuid" "uuid",
    "raw_base_config" "text",
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone
);


ALTER TABLE "auth"."instances" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."instances" IS 'Auth: Manages users across multiple sites.';



CREATE TABLE IF NOT EXISTS "auth"."mfa_amr_claims" (
    "session_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone NOT NULL,
    "updated_at" timestamp with time zone NOT NULL,
    "authentication_method" "text" NOT NULL,
    "id" "uuid" NOT NULL
);


ALTER TABLE "auth"."mfa_amr_claims" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."mfa_amr_claims" IS 'auth: stores authenticator method reference claims for multi factor authentication';



CREATE TABLE IF NOT EXISTS "auth"."mfa_challenges" (
    "id" "uuid" NOT NULL,
    "factor_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone NOT NULL,
    "verified_at" timestamp with time zone,
    "ip_address" "inet" NOT NULL,
    "otp_code" "text",
    "web_authn_session_data" "jsonb"
);


ALTER TABLE "auth"."mfa_challenges" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."mfa_challenges" IS 'auth: stores metadata about challenge requests made';



CREATE TABLE IF NOT EXISTS "auth"."mfa_factors" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "friendly_name" "text",
    "factor_type" "auth"."factor_type" NOT NULL,
    "status" "auth"."factor_status" NOT NULL,
    "created_at" timestamp with time zone NOT NULL,
    "updated_at" timestamp with time zone NOT NULL,
    "secret" "text",
    "phone" "text",
    "last_challenged_at" timestamp with time zone,
    "web_authn_credential" "jsonb",
    "web_authn_aaguid" "uuid",
    "last_webauthn_challenge_data" "jsonb"
);


ALTER TABLE "auth"."mfa_factors" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."mfa_factors" IS 'auth: stores metadata about factors';



COMMENT ON COLUMN "auth"."mfa_factors"."last_webauthn_challenge_data" IS 'Stores the latest WebAuthn challenge data including attestation/assertion for customer verification';



CREATE TABLE IF NOT EXISTS "auth"."oauth_authorizations" (
    "id" "uuid" NOT NULL,
    "authorization_id" "text" NOT NULL,
    "client_id" "uuid" NOT NULL,
    "user_id" "uuid",
    "redirect_uri" "text" NOT NULL,
    "scope" "text" NOT NULL,
    "state" "text",
    "resource" "text",
    "code_challenge" "text",
    "code_challenge_method" "auth"."code_challenge_method",
    "response_type" "auth"."oauth_response_type" DEFAULT 'code'::"auth"."oauth_response_type" NOT NULL,
    "status" "auth"."oauth_authorization_status" DEFAULT 'pending'::"auth"."oauth_authorization_status" NOT NULL,
    "authorization_code" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone DEFAULT ("now"() + '00:03:00'::interval) NOT NULL,
    "approved_at" timestamp with time zone,
    "nonce" "text",
    CONSTRAINT "oauth_authorizations_authorization_code_length" CHECK (("char_length"("authorization_code") <= 255)),
    CONSTRAINT "oauth_authorizations_code_challenge_length" CHECK (("char_length"("code_challenge") <= 128)),
    CONSTRAINT "oauth_authorizations_expires_at_future" CHECK (("expires_at" > "created_at")),
    CONSTRAINT "oauth_authorizations_nonce_length" CHECK (("char_length"("nonce") <= 255)),
    CONSTRAINT "oauth_authorizations_redirect_uri_length" CHECK (("char_length"("redirect_uri") <= 2048)),
    CONSTRAINT "oauth_authorizations_resource_length" CHECK (("char_length"("resource") <= 2048)),
    CONSTRAINT "oauth_authorizations_scope_length" CHECK (("char_length"("scope") <= 4096)),
    CONSTRAINT "oauth_authorizations_state_length" CHECK (("char_length"("state") <= 4096))
);


ALTER TABLE "auth"."oauth_authorizations" OWNER TO "supabase_auth_admin";


CREATE TABLE IF NOT EXISTS "auth"."oauth_client_states" (
    "id" "uuid" NOT NULL,
    "provider_type" "text" NOT NULL,
    "code_verifier" "text",
    "created_at" timestamp with time zone NOT NULL
);


ALTER TABLE "auth"."oauth_client_states" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."oauth_client_states" IS 'Stores OAuth states for third-party provider authentication flows where Supabase acts as the OAuth client.';



CREATE TABLE IF NOT EXISTS "auth"."oauth_clients" (
    "id" "uuid" NOT NULL,
    "client_secret_hash" "text",
    "registration_type" "auth"."oauth_registration_type" NOT NULL,
    "redirect_uris" "text" NOT NULL,
    "grant_types" "text" NOT NULL,
    "client_name" "text",
    "client_uri" "text",
    "logo_uri" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    "client_type" "auth"."oauth_client_type" DEFAULT 'confidential'::"auth"."oauth_client_type" NOT NULL,
    "token_endpoint_auth_method" "text" NOT NULL,
    CONSTRAINT "oauth_clients_client_name_length" CHECK (("char_length"("client_name") <= 1024)),
    CONSTRAINT "oauth_clients_client_uri_length" CHECK (("char_length"("client_uri") <= 2048)),
    CONSTRAINT "oauth_clients_logo_uri_length" CHECK (("char_length"("logo_uri") <= 2048)),
    CONSTRAINT "oauth_clients_token_endpoint_auth_method_check" CHECK (("token_endpoint_auth_method" = ANY (ARRAY['client_secret_basic'::"text", 'client_secret_post'::"text", 'none'::"text"])))
);


ALTER TABLE "auth"."oauth_clients" OWNER TO "supabase_auth_admin";


CREATE TABLE IF NOT EXISTS "auth"."oauth_consents" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "client_id" "uuid" NOT NULL,
    "scopes" "text" NOT NULL,
    "granted_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "revoked_at" timestamp with time zone,
    CONSTRAINT "oauth_consents_revoked_after_granted" CHECK ((("revoked_at" IS NULL) OR ("revoked_at" >= "granted_at"))),
    CONSTRAINT "oauth_consents_scopes_length" CHECK (("char_length"("scopes") <= 2048)),
    CONSTRAINT "oauth_consents_scopes_not_empty" CHECK (("char_length"(TRIM(BOTH FROM "scopes")) > 0))
);


ALTER TABLE "auth"."oauth_consents" OWNER TO "supabase_auth_admin";


CREATE TABLE IF NOT EXISTS "auth"."one_time_tokens" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "token_type" "auth"."one_time_token_type" NOT NULL,
    "token_hash" "text" NOT NULL,
    "relates_to" "text" NOT NULL,
    "created_at" timestamp without time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp without time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "one_time_tokens_token_hash_check" CHECK (("char_length"("token_hash") > 0))
);


ALTER TABLE "auth"."one_time_tokens" OWNER TO "supabase_auth_admin";


CREATE TABLE IF NOT EXISTS "auth"."refresh_tokens" (
    "instance_id" "uuid",
    "id" bigint NOT NULL,
    "token" character varying(255),
    "user_id" character varying(255),
    "revoked" boolean,
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "parent" character varying(255),
    "session_id" "uuid"
);


ALTER TABLE "auth"."refresh_tokens" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."refresh_tokens" IS 'Auth: Store of tokens used to refresh JWT tokens once they expire.';



CREATE SEQUENCE IF NOT EXISTS "auth"."refresh_tokens_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "auth"."refresh_tokens_id_seq" OWNER TO "supabase_auth_admin";


ALTER SEQUENCE "auth"."refresh_tokens_id_seq" OWNED BY "auth"."refresh_tokens"."id";



CREATE TABLE IF NOT EXISTS "auth"."saml_providers" (
    "id" "uuid" NOT NULL,
    "sso_provider_id" "uuid" NOT NULL,
    "entity_id" "text" NOT NULL,
    "metadata_xml" "text" NOT NULL,
    "metadata_url" "text",
    "attribute_mapping" "jsonb",
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "name_id_format" "text",
    CONSTRAINT "entity_id not empty" CHECK (("char_length"("entity_id") > 0)),
    CONSTRAINT "metadata_url not empty" CHECK ((("metadata_url" = NULL::"text") OR ("char_length"("metadata_url") > 0))),
    CONSTRAINT "metadata_xml not empty" CHECK (("char_length"("metadata_xml") > 0))
);


ALTER TABLE "auth"."saml_providers" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."saml_providers" IS 'Auth: Manages SAML Identity Provider connections.';



CREATE TABLE IF NOT EXISTS "auth"."saml_relay_states" (
    "id" "uuid" NOT NULL,
    "sso_provider_id" "uuid" NOT NULL,
    "request_id" "text" NOT NULL,
    "for_email" "text",
    "redirect_to" "text",
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "flow_state_id" "uuid",
    CONSTRAINT "request_id not empty" CHECK (("char_length"("request_id") > 0))
);


ALTER TABLE "auth"."saml_relay_states" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."saml_relay_states" IS 'Auth: Contains SAML Relay State information for each Service Provider initiated login.';



CREATE TABLE IF NOT EXISTS "auth"."schema_migrations" (
    "version" character varying(255) NOT NULL
);


ALTER TABLE "auth"."schema_migrations" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."schema_migrations" IS 'Auth: Manages updates to the auth system.';



CREATE TABLE IF NOT EXISTS "auth"."sessions" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "factor_id" "uuid",
    "aal" "auth"."aal_level",
    "not_after" timestamp with time zone,
    "refreshed_at" timestamp without time zone,
    "user_agent" "text",
    "ip" "inet",
    "tag" "text",
    "oauth_client_id" "uuid",
    "refresh_token_hmac_key" "text",
    "refresh_token_counter" bigint,
    "scopes" "text",
    CONSTRAINT "sessions_scopes_length" CHECK (("char_length"("scopes") <= 4096))
);


ALTER TABLE "auth"."sessions" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."sessions" IS 'Auth: Stores session data associated to a user.';



COMMENT ON COLUMN "auth"."sessions"."not_after" IS 'Auth: Not after is a nullable column that contains a timestamp after which the session should be regarded as expired.';



COMMENT ON COLUMN "auth"."sessions"."refresh_token_hmac_key" IS 'Holds a HMAC-SHA256 key used to sign refresh tokens for this session.';



COMMENT ON COLUMN "auth"."sessions"."refresh_token_counter" IS 'Holds the ID (counter) of the last issued refresh token.';



CREATE TABLE IF NOT EXISTS "auth"."sso_domains" (
    "id" "uuid" NOT NULL,
    "sso_provider_id" "uuid" NOT NULL,
    "domain" "text" NOT NULL,
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    CONSTRAINT "domain not empty" CHECK (("char_length"("domain") > 0))
);


ALTER TABLE "auth"."sso_domains" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."sso_domains" IS 'Auth: Manages SSO email address domain mapping to an SSO Identity Provider.';



CREATE TABLE IF NOT EXISTS "auth"."sso_providers" (
    "id" "uuid" NOT NULL,
    "resource_id" "text",
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "disabled" boolean,
    CONSTRAINT "resource_id not empty" CHECK ((("resource_id" = NULL::"text") OR ("char_length"("resource_id") > 0)))
);


ALTER TABLE "auth"."sso_providers" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."sso_providers" IS 'Auth: Manages SSO identity provider information; see saml_providers for SAML.';



COMMENT ON COLUMN "auth"."sso_providers"."resource_id" IS 'Auth: Uniquely identifies a SSO provider according to a user-chosen resource ID (case insensitive), useful in infrastructure as code.';



CREATE TABLE IF NOT EXISTS "auth"."users" (
    "instance_id" "uuid",
    "id" "uuid" NOT NULL,
    "aud" character varying(255),
    "role" character varying(255),
    "email" character varying(255),
    "encrypted_password" character varying(255),
    "email_confirmed_at" timestamp with time zone,
    "invited_at" timestamp with time zone,
    "confirmation_token" character varying(255),
    "confirmation_sent_at" timestamp with time zone,
    "recovery_token" character varying(255),
    "recovery_sent_at" timestamp with time zone,
    "email_change_token_new" character varying(255),
    "email_change" character varying(255),
    "email_change_sent_at" timestamp with time zone,
    "last_sign_in_at" timestamp with time zone,
    "raw_app_meta_data" "jsonb",
    "raw_user_meta_data" "jsonb",
    "is_super_admin" boolean,
    "created_at" timestamp with time zone,
    "updated_at" timestamp with time zone,
    "phone" "text" DEFAULT NULL::character varying,
    "phone_confirmed_at" timestamp with time zone,
    "phone_change" "text" DEFAULT ''::character varying,
    "phone_change_token" character varying(255) DEFAULT ''::character varying,
    "phone_change_sent_at" timestamp with time zone,
    "confirmed_at" timestamp with time zone GENERATED ALWAYS AS (LEAST("email_confirmed_at", "phone_confirmed_at")) STORED,
    "email_change_token_current" character varying(255) DEFAULT ''::character varying,
    "email_change_confirm_status" smallint DEFAULT 0,
    "banned_until" timestamp with time zone,
    "reauthentication_token" character varying(255) DEFAULT ''::character varying,
    "reauthentication_sent_at" timestamp with time zone,
    "is_sso_user" boolean DEFAULT false NOT NULL,
    "deleted_at" timestamp with time zone,
    "is_anonymous" boolean DEFAULT false NOT NULL,
    CONSTRAINT "users_email_change_confirm_status_check" CHECK ((("email_change_confirm_status" >= 0) AND ("email_change_confirm_status" <= 2)))
);


ALTER TABLE "auth"."users" OWNER TO "supabase_auth_admin";


COMMENT ON TABLE "auth"."users" IS 'Auth: Stores user login data within a secure schema.';



COMMENT ON COLUMN "auth"."users"."is_sso_user" IS 'Auth: Set this column to true when the account comes from SSO. These accounts can have duplicate emails.';



CREATE TABLE IF NOT EXISTS "public"."acceptance_criteria" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "milestone_id" "uuid" NOT NULL,
    "seq" integer NOT NULL,
    "description" "text" NOT NULL,
    "category" "text" DEFAULT 'functional'::"text" NOT NULL,
    "is_objective" boolean DEFAULT false,
    "objective_metric" "text",
    "objective_threshold" "text",
    "is_met" boolean DEFAULT false,
    "verification_note" "text",
    "verified_by" "uuid",
    "verified_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "acceptance_criteria_category_check" CHECK (("category" = ANY (ARRAY['functional'::"text", 'performance'::"text", 'compatibility'::"text", 'quality'::"text", 'documentation'::"text"]))),
    CONSTRAINT "acceptance_criteria_seq_check" CHECK (("seq" >= 1))
);


ALTER TABLE "public"."acceptance_criteria" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."achievements" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "icon_url" "text",
    "category" "text" NOT NULL,
    "criteria" "jsonb" NOT NULL,
    "tier" "text",
    "points" integer DEFAULT 0,
    "has_progress" boolean DEFAULT false,
    "max_progress" integer,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "achievements_category_check" CHECK (("category" = ANY (ARRAY['project'::"text", 'skill'::"text", 'reputation'::"text", 'social'::"text", 'special'::"text"]))),
    CONSTRAINT "achievements_max_progress_check" CHECK (("max_progress" > 0)),
    CONSTRAINT "achievements_points_check" CHECK (("points" >= 0)),
    CONSTRAINT "achievements_tier_check" CHECK (("tier" = ANY (ARRAY['bronze'::"text", 'silver'::"text", 'gold'::"text", 'platinum'::"text"])))
);


ALTER TABLE "public"."achievements" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ai_generations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid",
    "milestone_id" "uuid",
    "quote_id" "uuid",
    "job_type" "text" NOT NULL,
    "status" "text" DEFAULT 'queued'::"text" NOT NULL,
    "requested_by" "uuid",
    "model_provider" "text" DEFAULT 'openai'::"text" NOT NULL,
    "model_name" "text" NOT NULL,
    "model_version" "text",
    "prompt_version" "text",
    "input" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "output" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "output_md" "text",
    "tokens_input" integer,
    "tokens_output" integer,
    "cost_usd" numeric(12,6),
    "error_message" "text",
    "error_detail" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "linked_spec_id" "uuid",
    "linked_contract_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "started_at" timestamp with time zone,
    "finished_at" timestamp with time zone,
    CONSTRAINT "ai_generations_cost_usd_check" CHECK (("cost_usd" >= (0)::numeric)),
    CONSTRAINT "ai_generations_job_type_check" CHECK (("job_type" = ANY (ARRAY['spec_generate'::"text", 'contract_generate'::"text", 'milestone_plan_generate'::"text", 'project_summary'::"text", 'risk_check'::"text", 'price_prediction'::"text"]))),
    CONSTRAINT "ai_generations_status_check" CHECK (("status" = ANY (ARRAY['queued'::"text", 'running'::"text", 'succeeded'::"text", 'failed'::"text", 'cancelled'::"text"]))),
    CONSTRAINT "ai_generations_tokens_input_check" CHECK (("tokens_input" >= 0)),
    CONSTRAINT "ai_generations_tokens_output_check" CHECK (("tokens_output" >= 0))
);


ALTER TABLE "public"."ai_generations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."attachments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "attachable_type" "text" NOT NULL,
    "attachable_id" "uuid" NOT NULL,
    "uploaded_by" "uuid" NOT NULL,
    "filename" "text" NOT NULL,
    "original_filename" "text" NOT NULL,
    "file_size" bigint NOT NULL,
    "mime_type" "text" NOT NULL,
    "storage_path" "text" NOT NULL,
    "storage_provider" "text" DEFAULT 's3'::"text",
    "metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "is_public" boolean DEFAULT false,
    "virus_scanned" boolean DEFAULT false,
    "virus_scan_result" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "deleted_at" timestamp with time zone,
    "sha256" "text",
    CONSTRAINT "attachments_file_size_check" CHECK (("file_size" >= 0)),
    CONSTRAINT "chk_attachments_sha256_hex" CHECK ((("sha256" IS NULL) OR ("sha256" ~ '^[0-9a-f]{64}$'::"text")))
);

ALTER TABLE ONLY "public"."attachments" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."attachments" OWNER TO "postgres";


COMMENT ON COLUMN "public"."attachments"."sha256" IS 'SHA256 of file content (computed by trusted backend/worker, not by client).';



CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" bigint NOT NULL,
    "project_id" "uuid",
    "actor_user_id" "uuid",
    "action" "text" NOT NULL,
    "details" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "ip_address" "inet",
    "user_agent" "text",
    "prev_hash" "text",
    "curr_hash" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."audit_logs" OWNER TO "postgres";


ALTER TABLE "public"."audit_logs" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."audit_logs_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."auto_resolutions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "dispute_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "trigger_type" "text" NOT NULL,
    "trigger_conditions" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "action" "text" NOT NULL,
    "amount" numeric(12,2),
    "refund_percentage" integer,
    "reason" "text" NOT NULL,
    "evidence" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "is_executed" boolean DEFAULT false,
    "executed_at" timestamp with time zone,
    "execution_result" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "is_overridden" boolean DEFAULT false,
    "overridden_by" "uuid",
    "override_reason" "text",
    "overridden_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "auto_resolutions_action_check" CHECK (("action" = ANY (ARRAY['release_payment'::"text", 'refund_client'::"text", 'partial_refund'::"text", 'escalate'::"text", 'cancel_milestone'::"text"]))),
    CONSTRAINT "auto_resolutions_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "auto_resolutions_refund_percentage_check" CHECK ((("refund_percentage" >= 0) AND ("refund_percentage" <= 100))),
    CONSTRAINT "auto_resolutions_trigger_type_check" CHECK (("trigger_type" = ANY (ARRAY['client_timeout'::"text", 'freelancer_timeout'::"text", 'client_unresponsive'::"text", 'freelancer_unresponsive'::"text", 'repeated_rejection'::"text", 'mutual_agreement'::"text", 'admin_override'::"text"])))
);


ALTER TABLE "public"."auto_resolutions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."badges" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "icon_url" "text",
    "category" "text",
    "criteria" "jsonb" NOT NULL,
    "rarity" "text" DEFAULT 'common'::"text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."badges" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."change_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "requested_by" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "impact_analysis" "text",
    "additional_amount" numeric(12,2) DEFAULT 0,
    "additional_days" integer DEFAULT 0,
    "status" "public"."change_request_status_enum" DEFAULT 'pending'::"public"."change_request_status_enum" NOT NULL,
    "reviewed_by" "uuid",
    "review_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "reviewed_at" timestamp with time zone,
    CONSTRAINT "change_requests_additional_amount_check" CHECK (("additional_amount" >= (0)::numeric)),
    CONSTRAINT "change_requests_additional_days_check" CHECK (("additional_days" >= 0))
);


ALTER TABLE "public"."change_requests" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."community_event_registrations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "event_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "registered_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."community_event_registrations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."community_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "event_date" timestamp with time zone NOT NULL,
    "event_url" "text",
    "event_type" "text" DEFAULT 'online'::"text" NOT NULL,
    "max_participants" integer,
    "current_participants" integer DEFAULT 0 NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."community_events" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."consensus_records" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "consensus_type" "text" NOT NULL,
    "initiator_id" "uuid" NOT NULL,
    "confirmer_id" "uuid" NOT NULL,
    "content_hash" "text" NOT NULL,
    "details" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);

ALTER TABLE ONLY "public"."consensus_records" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."consensus_records" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."contract_signatures" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "signature_method" "text" DEFAULT 'electronic'::"text",
    "signature_ip" "inet",
    "signature_hash" "text" NOT NULL,
    "signature_data" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "signed_at" timestamp with time zone DEFAULT "now"(),
    "doc_hash" "text"
);

ALTER TABLE ONLY "public"."contract_signatures" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."contract_signatures" OWNER TO "postgres";


COMMENT ON COLUMN "public"."contract_signatures"."doc_hash" IS 'Hash of the contract (contracts.final_doc_hash) at signing time.';



CREATE TABLE IF NOT EXISTS "public"."contracts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "content_md" "text" NOT NULL,
    "version" integer DEFAULT 1 NOT NULL,
    "status" "public"."contract_status_enum" DEFAULT 'draft'::"public"."contract_status_enum" NOT NULL,
    "final_doc_url" "text",
    "final_doc_hash" "text",
    "signed_at" timestamp with time zone,
    "expires_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "contracts_version_check" CHECK (("version" >= 1))
);

ALTER TABLE ONLY "public"."contracts" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."contracts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."deliverables" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "milestone_id" "uuid" NOT NULL,
    "submitted_by" "uuid" NOT NULL,
    "version" integer DEFAULT 1 NOT NULL,
    "is_latest" boolean DEFAULT true NOT NULL,
    "type" "text" NOT NULL,
    "url" "text" NOT NULL,
    "filename" "text",
    "file_size" bigint,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "attachment_id" "uuid",
    CONSTRAINT "deliverables_file_size_check" CHECK (("file_size" >= 0)),
    CONSTRAINT "deliverables_version_check" CHECK (("version" >= 1))
);

ALTER TABLE ONLY "public"."deliverables" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."deliverables" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."dispute_messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "dispute_id" "uuid" NOT NULL,
    "sender_id" "uuid" NOT NULL,
    "content" "text" NOT NULL,
    "attachments" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "is_internal" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."dispute_messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."disputes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "initiated_by" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "status" "public"."dispute_status_enum" DEFAULT 'negotiating'::"public"."dispute_status_enum" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "evidence_files" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "assigned_to" "uuid",
    "resolution_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "resolved_at" timestamp with time zone
);


ALTER TABLE "public"."disputes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."escrow_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "milestone_id" "uuid" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "total_platform_fee" numeric(12,2) DEFAULT 0 NOT NULL,
    "freelancer_payout" numeric(12,2) NOT NULL,
    "currency" "text" DEFAULT 'TWD'::"text",
    "status" "public"."escrow_status_enum" DEFAULT 'pending'::"public"."escrow_status_enum" NOT NULL,
    "provider" "text" DEFAULT 'stripe'::"text",
    "provider_intent_id" "text",
    "provider_transfer_id" "text",
    "provider_metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "funded_at" timestamp with time zone,
    "released_at" timestamp with time zone,
    "refunded_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "chk_escrow_amount_conservation" CHECK (("amount" = ("total_platform_fee" + "freelancer_payout"))),
    CONSTRAINT "escrow_transactions_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "escrow_transactions_freelancer_payout_check" CHECK (("freelancer_payout" >= (0)::numeric)),
    CONSTRAINT "escrow_transactions_total_platform_fee_check" CHECK (("total_platform_fee" >= (0)::numeric))
);


ALTER TABLE "public"."escrow_transactions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."freelancer_stats" (
    "user_id" "uuid" NOT NULL,
    "rating_points" integer DEFAULT 0 NOT NULL,
    "total_projects" integer DEFAULT 0 NOT NULL,
    "completed_projects" integer DEFAULT 0 NOT NULL,
    "total_earnings" numeric(12,2) DEFAULT 0 NOT NULL,
    "total_milestones" integer DEFAULT 0 NOT NULL,
    "on_time_milestones" integer DEFAULT 0 NOT NULL,
    "first_pass_milestones" integer DEFAULT 0 NOT NULL,
    "rework_milestones" integer DEFAULT 0 NOT NULL,
    "on_time_rate" numeric(5,4) DEFAULT 0,
    "first_pass_rate" numeric(5,4) DEFAULT 0,
    "rework_rate" numeric(5,4) DEFAULT 0,
    "placement_count" integer DEFAULT 0,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "freelancer_stats_check" CHECK ((("completed_projects" >= 0) AND ("completed_projects" <= "total_projects"))),
    CONSTRAINT "freelancer_stats_check1" CHECK ((("on_time_milestones" >= 0) AND ("on_time_milestones" <= "total_milestones"))),
    CONSTRAINT "freelancer_stats_check2" CHECK ((("first_pass_milestones" >= 0) AND ("first_pass_milestones" <= "total_milestones"))),
    CONSTRAINT "freelancer_stats_check3" CHECK ((("rework_milestones" >= 0) AND ("rework_milestones" <= "total_milestones"))),
    CONSTRAINT "freelancer_stats_first_pass_rate_check" CHECK ((("first_pass_rate" >= (0)::numeric) AND ("first_pass_rate" <= (1)::numeric))),
    CONSTRAINT "freelancer_stats_on_time_rate_check" CHECK ((("on_time_rate" >= (0)::numeric) AND ("on_time_rate" <= (1)::numeric))),
    CONSTRAINT "freelancer_stats_placement_count_check" CHECK ((("placement_count" >= 0) AND ("placement_count" <= 5))),
    CONSTRAINT "freelancer_stats_rating_points_check" CHECK (("rating_points" >= 0)),
    CONSTRAINT "freelancer_stats_rework_rate_check" CHECK ((("rework_rate" >= (0)::numeric) AND ("rework_rate" <= (1)::numeric))),
    CONSTRAINT "freelancer_stats_total_earnings_check" CHECK (("total_earnings" >= (0)::numeric)),
    CONSTRAINT "freelancer_stats_total_milestones_check" CHECK (("total_milestones" >= 0)),
    CONSTRAINT "freelancer_stats_total_projects_check" CHECK (("total_projects" >= 0))
);


ALTER TABLE "public"."freelancer_stats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."knowledge_article_feedback" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "article_id" "uuid" NOT NULL,
    "is_helpful" boolean NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."knowledge_article_feedback" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."knowledge_article_relations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "article_id" "uuid" NOT NULL,
    "related_article_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "no_self_relation" CHECK (("article_id" <> "related_article_id"))
);


ALTER TABLE "public"."knowledge_article_relations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."knowledge_articles" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text" NOT NULL,
    "title" "text" NOT NULL,
    "content" "text" NOT NULL,
    "category" "public"."knowledge_category" NOT NULL,
    "is_featured" boolean DEFAULT false NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "helpful_count" integer DEFAULT 0 NOT NULL,
    "not_helpful_count" integer DEFAULT 0 NOT NULL,
    "order_index" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."knowledge_articles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."kyc_verifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "provider" "text" DEFAULT 'manual'::"text" NOT NULL,
    "external_id" "text",
    "status" "public"."kyc_status_enum" DEFAULT 'pending'::"public"."kyc_status_enum" NOT NULL,
    "documents" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "metadata" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "rejection_reason" "text",
    "admin_notes" "text",
    "submitted_at" timestamp with time zone DEFAULT "now"(),
    "processed_at" timestamp with time zone,
    "processed_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."kyc_verifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."leaderboard_snapshots" (
    "id" bigint NOT NULL,
    "period_type" "text" NOT NULL,
    "period_start" "date" NOT NULL,
    "period_end" "date" NOT NULL,
    "leaderboard_type" "text" NOT NULL,
    "rankings" "jsonb" NOT NULL,
    "snapshot_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "leaderboard_snapshots_leaderboard_type_check" CHECK (("leaderboard_type" = ANY (ARRAY['top_freelancers'::"text", 'top_clients'::"text", 'rising_stars'::"text", 'most_skilled'::"text"]))),
    CONSTRAINT "leaderboard_snapshots_period_type_check" CHECK (("period_type" = ANY (ARRAY['weekly'::"text", 'monthly'::"text", 'quarterly'::"text", 'yearly'::"text"])))
);


ALTER TABLE "public"."leaderboard_snapshots" OWNER TO "postgres";


ALTER TABLE "public"."leaderboard_snapshots" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."leaderboard_snapshots_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."learning_progress" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "resource_id" "uuid" NOT NULL,
    "is_completed" boolean DEFAULT false NOT NULL,
    "progress_percentage" integer DEFAULT 0 NOT NULL,
    "rating" integer,
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "learning_progress_rating_check" CHECK ((("rating" >= 1) AND ("rating" <= 5)))
);


ALTER TABLE "public"."learning_progress" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."learning_resources" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "category" "public"."learning_category" NOT NULL,
    "thumbnail_url" "text",
    "content_url" "text",
    "content_type" "text" DEFAULT 'article'::"text" NOT NULL,
    "duration_minutes" integer,
    "view_count" integer DEFAULT 0 NOT NULL,
    "rating" numeric(2,1) DEFAULT 0,
    "rating_count" integer DEFAULT 0 NOT NULL,
    "is_featured" boolean DEFAULT false NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "order_index" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."learning_resources" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."mbti_progress" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "answers" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "current_question" integer DEFAULT 1 NOT NULL,
    "started_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."mbti_progress" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."mbti_questions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "question_number" integer NOT NULL,
    "question_text" "text" NOT NULL,
    "option_a" "text" NOT NULL,
    "option_b" "text" NOT NULL,
    "dimension" "public"."mbti_dimension" NOT NULL,
    "a_preference" character(1) NOT NULL,
    "b_preference" character(1) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."mbti_questions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."mbti_results" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "mbti_type" "public"."mbti_type" NOT NULL,
    "e_score" integer DEFAULT 0 NOT NULL,
    "i_score" integer DEFAULT 0 NOT NULL,
    "s_score" integer DEFAULT 0 NOT NULL,
    "n_score" integer DEFAULT 0 NOT NULL,
    "t_score" integer DEFAULT 0 NOT NULL,
    "f_score" integer DEFAULT 0 NOT NULL,
    "j_score" integer DEFAULT 0 NOT NULL,
    "p_score" integer DEFAULT 0 NOT NULL,
    "completed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."mbti_results" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "sender_id" "uuid" NOT NULL,
    "recipient_id" "uuid" NOT NULL,
    "project_id" "uuid",
    "subject" "text",
    "content" "text" NOT NULL,
    "attachments" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "is_read" boolean DEFAULT false,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."milestone_templates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "project_type" "public"."project_type_enum",
    "template_data" "jsonb" NOT NULL,
    "is_public" boolean DEFAULT false,
    "created_by" "uuid",
    "usage_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "milestone_templates_usage_count_check" CHECK (("usage_count" >= 0))
);


ALTER TABLE "public"."milestone_templates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."milestones" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "seq" integer NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "amount" numeric(12,2) NOT NULL,
    "weight" integer DEFAULT 0 NOT NULL,
    "status" "public"."milestone_status_enum" DEFAULT 'pending'::"public"."milestone_status_enum" NOT NULL,
    "due_date" "date",
    "timeout_days" integer,
    "submitted_at" timestamp with time zone,
    "accepted_at" timestamp with time zone,
    "revision_count" integer DEFAULT 0 NOT NULL,
    "max_revisions" integer DEFAULT 3,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "milestones_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "milestones_max_revisions_check" CHECK (("max_revisions" >= 0)),
    CONSTRAINT "milestones_revision_count_check" CHECK (("revision_count" >= 0)),
    CONSTRAINT "milestones_seq_check" CHECK (("seq" >= 1)),
    CONSTRAINT "milestones_timeout_days_check" CHECK (("timeout_days" > 0)),
    CONSTRAINT "milestones_weight_check" CHECK ((("weight" >= 0) AND ("weight" <= 100)))
);


ALTER TABLE "public"."milestones" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notification_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "email_new_message" boolean DEFAULT true,
    "email_new_bid" boolean DEFAULT true,
    "email_payment" boolean DEFAULT true,
    "email_daily_digest" boolean DEFAULT false,
    "desktop_notifications" boolean DEFAULT true,
    "sound_enabled" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."notification_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type" "public"."notification_type_enum" NOT NULL,
    "title" "text" NOT NULL,
    "content" "text",
    "reference_type" "text",
    "reference_id" "uuid",
    "is_read" boolean DEFAULT false,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payout_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "provider" "text" NOT NULL,
    "account_identifier" "text" NOT NULL,
    "account_details" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "is_primary" boolean DEFAULT false,
    "is_verified" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."payout_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."poc_conversions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "poc_project_id" "uuid" NOT NULL,
    "full_project_id" "uuid" NOT NULL,
    "poc_amount" numeric(12,2) NOT NULL,
    "full_project_amount" numeric(12,2) NOT NULL,
    "discount_percent" integer DEFAULT 0 NOT NULL,
    "discount_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "net_payable" numeric(12,2) NOT NULL,
    "days_to_convert" integer,
    "converted_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "poc_conversions_days_to_convert_check" CHECK (("days_to_convert" >= 0)),
    CONSTRAINT "poc_conversions_discount_amount_check" CHECK (("discount_amount" >= (0)::numeric)),
    CONSTRAINT "poc_conversions_discount_percent_check" CHECK ((("discount_percent" >= 0) AND ("discount_percent" <= 100))),
    CONSTRAINT "poc_conversions_full_project_amount_check" CHECK (("full_project_amount" >= (0)::numeric)),
    CONSTRAINT "poc_conversions_net_payable_check" CHECK (("net_payable" >= (0)::numeric)),
    CONSTRAINT "poc_conversions_poc_amount_check" CHECK (("poc_amount" >= (0)::numeric))
);


ALTER TABLE "public"."poc_conversions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."price_predictions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "source" "text" DEFAULT 'ai'::"text" NOT NULL,
    "requested_by" "uuid",
    "model_provider" "text" DEFAULT 'openai'::"text" NOT NULL,
    "model_name" "text" NOT NULL,
    "model_version" "text",
    "features_snapshot" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "predicted_budget_fixed" numeric(12,2),
    "predicted_hourly_rate" numeric(12,2),
    "confidence" numeric(5,4),
    "interval_low" numeric(12,2),
    "interval_high" numeric(12,2),
    "explanation" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "explanation_md" "text",
    "ai_generation_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "chk_interval_order" CHECK ((("interval_low" IS NULL) OR ("interval_high" IS NULL) OR ("interval_high" >= "interval_low"))),
    CONSTRAINT "price_predictions_confidence_check" CHECK ((("confidence" >= (0)::numeric) AND ("confidence" <= (1)::numeric))),
    CONSTRAINT "price_predictions_interval_high_check" CHECK (("interval_high" >= (0)::numeric)),
    CONSTRAINT "price_predictions_interval_low_check" CHECK (("interval_low" >= (0)::numeric)),
    CONSTRAINT "price_predictions_predicted_budget_fixed_check" CHECK (("predicted_budget_fixed" >= (0)::numeric)),
    CONSTRAINT "price_predictions_predicted_hourly_rate_check" CHECK (("predicted_hourly_rate" >= (0)::numeric)),
    CONSTRAINT "price_predictions_source_check" CHECK (("source" = ANY (ARRAY['manual'::"text", 'auto'::"text", 'ai'::"text"])))
);


ALTER TABLE "public"."price_predictions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."privacy_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "profile_visibility" "text" DEFAULT 'public'::"text" NOT NULL,
    "contact_visibility" "text" DEFAULT 'clients_only'::"text" NOT NULL,
    "allow_search_indexing" boolean DEFAULT false,
    "show_in_leaderboard" boolean DEFAULT true,
    "show_in_talent_pool" boolean DEFAULT true,
    "show_earnings" boolean DEFAULT false,
    "show_project_count" boolean DEFAULT true,
    "allow_analytics" boolean DEFAULT true,
    "allow_marketing_emails" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "privacy_settings_contact_visibility_check" CHECK (("contact_visibility" = ANY (ARRAY['public'::"text", 'clients_only'::"text", 'on_share'::"text", 'hidden'::"text"]))),
    CONSTRAINT "privacy_settings_profile_visibility_check" CHECK (("profile_visibility" = ANY (ARRAY['public'::"text", 'members_only'::"text", 'clients_only'::"text", 'private'::"text"])))
);


ALTER TABLE "public"."privacy_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."project_categories" (
    "id" bigint NOT NULL,
    "parent_id" bigint,
    "name_en" "text" NOT NULL,
    "name_zh" "text",
    "slug" "text" NOT NULL,
    "description" "text",
    "icon_url" "text",
    "order_index" integer DEFAULT 0,
    "is_active" boolean DEFAULT true,
    "project_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "project_categories_project_count_check" CHECK (("project_count" >= 0))
);


ALTER TABLE "public"."project_categories" OWNER TO "postgres";


ALTER TABLE "public"."project_categories" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."project_categories_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."project_skills" (
    "id" bigint NOT NULL,
    "project_id" "uuid" NOT NULL,
    "skill_id" bigint NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."project_skills" OWNER TO "postgres";


ALTER TABLE "public"."project_skills" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."project_skills_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."projects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "client_id" "uuid" NOT NULL,
    "freelancer_id" "uuid",
    "team_id" "uuid",
    "category_id" bigint,
    "title" "text" NOT NULL,
    "description" "text",
    "project_type" "public"."project_type_enum",
    "status" "public"."project_status_enum" DEFAULT 'draft'::"public"."project_status_enum" NOT NULL,
    "budget_type" "public"."budget_type_enum" DEFAULT 'fixed'::"public"."budget_type_enum",
    "budget_min" numeric(12,2),
    "hourly_rate" numeric(12,2),
    "currency" "text" DEFAULT 'TWD'::"text",
    "accepted_quote_id" "uuid",
    "estimated_hours" integer,
    "total_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "escrowed_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "released_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "is_poc" boolean DEFAULT false,
    "poc_parent_project_id" "uuid",
    "poc_amount" numeric(12,2),
    "template_id" "uuid",
    "completion_score" integer DEFAULT 0,
    "start_date" "date",
    "estimated_end_date" "date",
    "actual_end_date" "date",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    "budget_max" numeric,
    CONSTRAINT "chk_escrowed_lte_total" CHECK (("escrowed_amount" <= "total_amount")),
    CONSTRAINT "chk_provider_exclusive" CHECK ((NOT (("freelancer_id" IS NOT NULL) AND ("team_id" IS NOT NULL)))),
    CONSTRAINT "chk_released_lte_escrowed" CHECK (("released_amount" <= "escrowed_amount")),
    CONSTRAINT "projects_budget_amount_check" CHECK (("budget_min" >= (0)::numeric)),
    CONSTRAINT "projects_budget_max_check" CHECK (("budget_max" >= (0)::numeric)),
    CONSTRAINT "projects_completion_score_check" CHECK ((("completion_score" >= 0) AND ("completion_score" <= 100))),
    CONSTRAINT "projects_escrowed_amount_check" CHECK (("escrowed_amount" >= (0)::numeric)),
    CONSTRAINT "projects_estimated_hours_check" CHECK (("estimated_hours" >= 0)),
    CONSTRAINT "projects_hourly_rate_check" CHECK (("hourly_rate" >= (0)::numeric)),
    CONSTRAINT "projects_poc_amount_check" CHECK (("poc_amount" >= (0)::numeric)),
    CONSTRAINT "projects_released_amount_check" CHECK (("released_amount" >= (0)::numeric)),
    CONSTRAINT "projects_total_amount_check" CHECK (("total_amount" >= (0)::numeric))
);


ALTER TABLE "public"."projects" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."quotes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "freelancer_id" "uuid",
    "team_id" "uuid",
    "poc_amount" numeric(12,2),
    "poc_duration_days" integer,
    "poc_deliverables" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "poc_revisions" integer DEFAULT 2,
    "full_project_amount" numeric(12,2),
    "full_project_amount_max" numeric(12,2),
    "full_project_duration_days" integer,
    "proposed_milestones" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "cover_letter" "text",
    "highlights" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "attachments" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "status" "public"."quote_status_enum" DEFAULT 'draft'::"public"."quote_status_enum" NOT NULL,
    "client_feedback" "text",
    "rejection_reason" "text",
    "submitted_at" timestamp with time zone,
    "viewed_at" timestamp with time zone,
    "responded_at" timestamp with time zone,
    "expires_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "chk_quote_amount_max" CHECK ((("full_project_amount_max" IS NULL) OR ("full_project_amount_max" >= "full_project_amount"))),
    CONSTRAINT "chk_quote_provider_exclusive" CHECK ((NOT (("freelancer_id" IS NOT NULL) AND ("team_id" IS NOT NULL)))),
    CONSTRAINT "chk_quote_provider_required" CHECK ((("freelancer_id" IS NOT NULL) OR ("team_id" IS NOT NULL))),
    CONSTRAINT "quotes_full_project_amount_check" CHECK (("full_project_amount" >= (0)::numeric)),
    CONSTRAINT "quotes_full_project_duration_days_check" CHECK (("full_project_duration_days" > 0)),
    CONSTRAINT "quotes_poc_amount_check" CHECK (("poc_amount" >= (0)::numeric)),
    CONSTRAINT "quotes_poc_duration_days_check" CHECK (("poc_duration_days" > 0)),
    CONSTRAINT "quotes_poc_revisions_check" CHECK (("poc_revisions" >= 0))
);


ALTER TABLE "public"."quotes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."rating_history" (
    "id" bigint NOT NULL,
    "user_id" "uuid" NOT NULL,
    "average_rating" numeric(3,2),
    "total_ratings" integer,
    "as_client_average" numeric(3,2),
    "as_client_count" integer,
    "as_freelancer_average" numeric(3,2),
    "as_freelancer_count" integer,
    "quality_average" numeric(3,2),
    "communication_average" numeric(3,2),
    "professionalism_average" numeric(3,2),
    "timeliness_average" numeric(3,2),
    "snapshot_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."rating_history" OWNER TO "postgres";


ALTER TABLE "public"."rating_history" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."rating_history_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."rp_history" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "change_amount" integer NOT NULL,
    "reason" "text" NOT NULL,
    "reference_type" "text",
    "reference_id" "uuid",
    "balance_after" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "rp_history_balance_after_check" CHECK (("balance_after" >= 0))
);


ALTER TABLE "public"."rp_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."service_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "availability" "text" DEFAULT 'available'::"text" NOT NULL,
    "hourly_rate_min" integer,
    "hourly_rate_max" integer,
    "project_budget_min" integer,
    "accept_fixed_price" boolean DEFAULT true,
    "accept_hourly" boolean DEFAULT true,
    "accept_long_term" boolean DEFAULT false,
    "hours_per_week" "text" DEFAULT '20-30'::"text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "experience_level" "text" DEFAULT 'less_than_1'::"text",
    CONSTRAINT "service_settings_availability_check" CHECK (("availability" = ANY (ARRAY['available'::"text", 'busy'::"text", 'unavailable'::"text"]))),
    CONSTRAINT "service_settings_check" CHECK (("hourly_rate_max" >= "hourly_rate_min")),
    CONSTRAINT "service_settings_hourly_rate_min_check" CHECK (("hourly_rate_min" >= 0)),
    CONSTRAINT "service_settings_hours_per_week_check" CHECK (("hours_per_week" = ANY (ARRAY['1-10'::"text", '10-20'::"text", '20-30'::"text", '30-40'::"text", '40+'::"text"]))),
    CONSTRAINT "service_settings_project_budget_min_check" CHECK (("project_budget_min" >= 0))
);


ALTER TABLE "public"."service_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."skills" (
    "id" bigint NOT NULL,
    "name" "public"."citext" NOT NULL,
    "category" "public"."skill_category_enum" NOT NULL,
    "is_verified" boolean DEFAULT false,
    "icon_url" "text",
    "description" "text",
    "user_count" integer DEFAULT 0,
    "project_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "skills_project_count_check" CHECK (("project_count" >= 0)),
    CONSTRAINT "skills_user_count_check" CHECK (("user_count" >= 0))
);


ALTER TABLE "public"."skills" OWNER TO "postgres";


ALTER TABLE "public"."skills" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."skills_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."spec_template_questions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "template_id" "uuid" NOT NULL,
    "seq" integer NOT NULL,
    "question_text" "text" NOT NULL,
    "question_type" "text" NOT NULL,
    "options" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "is_required" boolean DEFAULT false,
    "validation_rules" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "help_text" "text",
    "placeholder" "text",
    CONSTRAINT "spec_template_questions_question_type_check" CHECK (("question_type" = ANY (ARRAY['short_text'::"text", 'long_text'::"text", 'multiple_choice'::"text", 'checkbox'::"text", 'number'::"text", 'date'::"text", 'file_upload'::"text"]))),
    CONSTRAINT "spec_template_questions_seq_check" CHECK (("seq" >= 1))
);


ALTER TABLE "public"."spec_template_questions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."spec_templates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "description" "text",
    "category_id" bigint,
    "project_type" "public"."project_type_enum",
    "template_structure" "jsonb" NOT NULL,
    "is_public" boolean DEFAULT false,
    "created_by" "uuid",
    "usage_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "spec_templates_usage_count_check" CHECK (("usage_count" >= 0))
);


ALTER TABLE "public"."spec_templates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."specs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "version" integer DEFAULT 1 NOT NULL,
    "content_md" "text",
    "raw_data" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "is_active" boolean DEFAULT true,
    "content_hash" "text",
    CONSTRAINT "chk_specs_content_hash_hex" CHECK ((("content_hash" IS NULL) OR ("content_hash" ~ '^[0-9a-f]{64}$'::"text"))),
    CONSTRAINT "specs_version_check" CHECK (("version" >= 1))
);

ALTER TABLE ONLY "public"."specs" FORCE ROW LEVEL SECURITY;


ALTER TABLE "public"."specs" OWNER TO "postgres";


COMMENT ON COLUMN "public"."specs"."content_hash" IS 'SHA256 of (content_md + raw_data + version + project_id), to make spec tamper-evident.';



CREATE TABLE IF NOT EXISTS "public"."team_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "team_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "role" "public"."team_role_enum" DEFAULT 'member'::"public"."team_role_enum" NOT NULL,
    "is_active" boolean DEFAULT true,
    "joined_at" timestamp with time zone DEFAULT "now"(),
    "left_at" timestamp with time zone
);


ALTER TABLE "public"."team_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."team_stats" (
    "team_id" "uuid" NOT NULL,
    "total_projects" integer DEFAULT 0 NOT NULL,
    "completed_projects" integer DEFAULT 0 NOT NULL,
    "total_earnings" numeric(12,2) DEFAULT 0 NOT NULL,
    "average_project_rating" numeric(3,2) DEFAULT 0,
    "on_time_delivery_rate" numeric(5,4) DEFAULT 0,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "team_stats_average_project_rating_check" CHECK ((("average_project_rating" >= (0)::numeric) AND ("average_project_rating" <= (5)::numeric))),
    CONSTRAINT "team_stats_check" CHECK ((("completed_projects" >= 0) AND ("completed_projects" <= "total_projects"))),
    CONSTRAINT "team_stats_on_time_delivery_rate_check" CHECK ((("on_time_delivery_rate" >= (0)::numeric) AND ("on_time_delivery_rate" <= (1)::numeric))),
    CONSTRAINT "team_stats_total_earnings_check" CHECK (("total_earnings" >= (0)::numeric)),
    CONSTRAINT "team_stats_total_projects_check" CHECK (("total_projects" >= 0))
);


ALTER TABLE "public"."team_stats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."teams" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "owner_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "type" "public"."team_type_enum" DEFAULT 'studio'::"public"."team_type_enum" NOT NULL,
    "description" "text",
    "logo_url" "text",
    "member_count" integer DEFAULT 1 NOT NULL,
    "is_verified" boolean DEFAULT false,
    "is_accepting_projects" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    CONSTRAINT "teams_member_count_check" CHECK ((("member_count" >= 1) AND ("member_count" <= 10)))
);


ALTER TABLE "public"."teams" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_achievements" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "achievement_id" "uuid" NOT NULL,
    "current_progress" integer DEFAULT 0,
    "is_completed" boolean DEFAULT false,
    "started_at" timestamp with time zone DEFAULT "now"(),
    "completed_at" timestamp with time zone,
    CONSTRAINT "user_achievements_current_progress_check" CHECK (("current_progress" >= 0))
);


ALTER TABLE "public"."user_achievements" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_activity_logs" (
    "id" bigint NOT NULL,
    "user_id" "uuid" NOT NULL,
    "action_type" "text" NOT NULL,
    "action_category" "text",
    "resource_type" "text",
    "resource_id" "uuid",
    "details" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "ip_address" "inet",
    "user_agent" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "user_activity_logs_action_category_check" CHECK (("action_category" = ANY (ARRAY['profile'::"text", 'project'::"text", 'milestone'::"text", 'payment'::"text", 'message'::"text", 'settings'::"text", 'system'::"text"])))
);


ALTER TABLE "public"."user_activity_logs" OWNER TO "postgres";


ALTER TABLE "public"."user_activity_logs" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."user_activity_logs_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."user_badges" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "badge_id" "uuid" NOT NULL,
    "earned_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."user_badges" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_login_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "login_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "ip_address" "inet",
    "user_agent" "text",
    "device_type" "text",
    "browser" "text",
    "os" "text",
    "country" "text",
    "city" "text",
    "login_method" "text" DEFAULT 'clerk'::"text",
    "is_suspicious" boolean DEFAULT false,
    "suspicious_reason" "text",
    "logout_at" timestamp with time zone,
    "session_duration" integer,
    CONSTRAINT "user_login_logs_login_method_check" CHECK (("login_method" = ANY (ARRAY['clerk'::"text", 'google'::"text", 'github'::"text", 'email'::"text", 'sso'::"text"]))),
    CONSTRAINT "user_login_logs_session_duration_check" CHECK (("session_duration" >= 0))
);


ALTER TABLE "public"."user_login_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_portfolio_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "project_url" "text",
    "primary_skill_id" bigint,
    "start_date" "date",
    "end_date" "date",
    "is_visible" boolean DEFAULT true,
    "order_index" integer DEFAULT 0,
    "view_count" integer DEFAULT 0,
    "like_count" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    "thumbnail_url" "text",
    "technologies" "text"[] DEFAULT '{}'::"text"[],
    CONSTRAINT "user_portfolio_items_like_count_check" CHECK (("like_count" >= 0)),
    CONSTRAINT "user_portfolio_items_view_count_check" CHECK (("view_count" >= 0))
);


ALTER TABLE "public"."user_portfolio_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_ratings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "from_user_id" "uuid" NOT NULL,
    "to_user_id" "uuid" NOT NULL,
    "role" "text" NOT NULL,
    "overall_rating" integer NOT NULL,
    "quality_rating" integer,
    "communication_rating" integer,
    "professionalism_rating" integer,
    "timeliness_rating" integer,
    "comment" "text",
    "would_work_again" boolean,
    "is_public" boolean DEFAULT true,
    "is_flagged" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "user_ratings_communication_rating_check" CHECK ((("communication_rating" >= 1) AND ("communication_rating" <= 5))),
    CONSTRAINT "user_ratings_overall_rating_check" CHECK ((("overall_rating" >= 1) AND ("overall_rating" <= 5))),
    CONSTRAINT "user_ratings_professionalism_rating_check" CHECK ((("professionalism_rating" >= 1) AND ("professionalism_rating" <= 5))),
    CONSTRAINT "user_ratings_quality_rating_check" CHECK ((("quality_rating" >= 1) AND ("quality_rating" <= 5))),
    CONSTRAINT "user_ratings_role_check" CHECK (("role" = ANY (ARRAY['client'::"text", 'freelancer'::"text"]))),
    CONSTRAINT "user_ratings_timeliness_rating_check" CHECK ((("timeliness_rating" >= 1) AND ("timeliness_rating" <= 5)))
);


ALTER TABLE "public"."user_ratings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_skills" (
    "id" bigint NOT NULL,
    "user_id" "uuid" NOT NULL,
    "skill_id" bigint NOT NULL,
    "is_verified" boolean DEFAULT false,
    "verified_by" "uuid",
    "verified_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."user_skills" OWNER TO "postgres";


ALTER TABLE "public"."user_skills" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."user_skills_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "clerk_user_id" "text" NOT NULL,
    "email" "public"."citext" NOT NULL,
    "real_name" "text",
    "display_name" "text",
    "avatar_url" "text",
    "bio" "text",
    "system_role" "public"."system_role_enum" DEFAULT 'user'::"public"."system_role_enum" NOT NULL,
    "identity_type" "public"."identity_type_enum" DEFAULT 'client'::"public"."identity_type_enum" NOT NULL,
    "kyc_status" "public"."kyc_status_enum" DEFAULT 'unverified'::"public"."kyc_status_enum" NOT NULL,
    "kyc_verified_at" timestamp with time zone,
    "phone" "text",
    "timezone" "text" DEFAULT 'UTC+8'::"text",
    "language" "text" DEFAULT 'zh-TW'::"text",
    "is_active" boolean DEFAULT true,
    "is_email_verified" boolean DEFAULT false,
    "last_login_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    "location" "text"
);


ALTER TABLE "public"."users" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_contract_signature_mismatches" AS
 SELECT "c"."id" AS "contract_id",
    "c"."project_id",
    "c"."status",
    "c"."final_doc_hash",
    "cs"."id" AS "signature_id",
    "cs"."user_id",
    "cs"."doc_hash" AS "signature_doc_hash",
    "cs"."signed_at"
   FROM ("public"."contracts" "c"
     JOIN "public"."contract_signatures" "cs" ON (("cs"."contract_id" = "c"."id")))
  WHERE ("cs"."doc_hash" IS DISTINCT FROM "c"."final_doc_hash");


ALTER VIEW "public"."v_contract_signature_mismatches" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_unverified_deliverables" AS
 SELECT "d"."id" AS "deliverable_id",
    "d"."milestone_id",
    "m"."project_id",
    "d"."filename",
    "d"."created_at",
    "a"."sha256",
        CASE
            WHEN ("a"."sha256" IS NULL) THEN 'No hash'::"text"
            WHEN ("a"."virus_scanned" = false) THEN 'Not scanned'::"text"
            ELSE 'Needs verification'::"text"
        END AS "issue"
   FROM (("public"."deliverables" "d"
     JOIN "public"."milestones" "m" ON (("m"."id" = "d"."milestone_id")))
     LEFT JOIN "public"."attachments" "a" ON (("a"."id" = "d"."attachment_id")))
  WHERE (("a"."sha256" IS NULL) OR ("a"."virus_scanned" = false));


ALTER VIEW "public"."v_unverified_deliverables" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_security_alerts" AS
 SELECT 'contract_signature_mismatch'::"text" AS "alert_type",
    ("v_contract_signature_mismatches"."contract_id")::"text" AS "resource_id",
    'Contract signatures do not match final_doc_hash'::"text" AS "message",
    "now"() AS "checked_at"
   FROM "public"."v_contract_signature_mismatches"
UNION ALL
 SELECT 'missing_deliverable_hash'::"text" AS "alert_type",
    ("v_unverified_deliverables"."deliverable_id")::"text" AS "resource_id",
    'Deliverable missing SHA256'::"text" AS "message",
    "now"() AS "checked_at"
   FROM "public"."v_unverified_deliverables"
  WHERE ("v_unverified_deliverables"."issue" = 'No hash'::"text")
UNION ALL
 SELECT 'contract_missing_hash'::"text" AS "alert_type",
    ("contracts"."id")::"text" AS "resource_id",
    'Active contract missing final_doc_hash'::"text" AS "message",
    "now"() AS "checked_at"
   FROM "public"."contracts"
  WHERE (("contracts"."status" = ANY (ARRAY['active'::"public"."contract_status_enum", 'completed'::"public"."contract_status_enum"])) AND ("contracts"."final_doc_hash" IS NULL));


ALTER VIEW "public"."v_security_alerts" OWNER TO "postgres";


COMMENT ON VIEW "public"."v_security_alerts" IS 'Consolidated security alerts: signature mismatches, missing hashes. Query regularly and alert if COUNT(*) > 0.';



CREATE TABLE IF NOT EXISTS "storage"."buckets" (
    "id" "text" NOT NULL,
    "name" "text" NOT NULL,
    "owner" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "public" boolean DEFAULT false,
    "avif_autodetection" boolean DEFAULT false,
    "file_size_limit" bigint,
    "allowed_mime_types" "text"[],
    "owner_id" "text",
    "type" "storage"."buckettype" DEFAULT 'STANDARD'::"storage"."buckettype" NOT NULL
);


ALTER TABLE "storage"."buckets" OWNER TO "supabase_storage_admin";


COMMENT ON COLUMN "storage"."buckets"."owner" IS 'Field is deprecated, use owner_id instead';



CREATE TABLE IF NOT EXISTS "storage"."buckets_analytics" (
    "name" "text" NOT NULL,
    "type" "storage"."buckettype" DEFAULT 'ANALYTICS'::"storage"."buckettype" NOT NULL,
    "format" "text" DEFAULT 'ICEBERG'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "deleted_at" timestamp with time zone
);


ALTER TABLE "storage"."buckets_analytics" OWNER TO "supabase_storage_admin";


CREATE TABLE IF NOT EXISTS "storage"."buckets_vectors" (
    "id" "text" NOT NULL,
    "type" "storage"."buckettype" DEFAULT 'VECTOR'::"storage"."buckettype" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "storage"."buckets_vectors" OWNER TO "supabase_storage_admin";


CREATE TABLE IF NOT EXISTS "storage"."migrations" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "hash" character varying(40) NOT NULL,
    "executed_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE "storage"."migrations" OWNER TO "supabase_storage_admin";


CREATE TABLE IF NOT EXISTS "storage"."objects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "bucket_id" "text",
    "name" "text",
    "owner" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "last_accessed_at" timestamp with time zone DEFAULT "now"(),
    "metadata" "jsonb",
    "path_tokens" "text"[] GENERATED ALWAYS AS ("string_to_array"("name", '/'::"text")) STORED,
    "version" "text",
    "owner_id" "text",
    "user_metadata" "jsonb"
);


ALTER TABLE "storage"."objects" OWNER TO "supabase_storage_admin";


COMMENT ON COLUMN "storage"."objects"."owner" IS 'Field is deprecated, use owner_id instead';



CREATE TABLE IF NOT EXISTS "storage"."s3_multipart_uploads" (
    "id" "text" NOT NULL,
    "in_progress_size" bigint DEFAULT 0 NOT NULL,
    "upload_signature" "text" NOT NULL,
    "bucket_id" "text" NOT NULL,
    "key" "text" NOT NULL COLLATE "pg_catalog"."C",
    "version" "text" NOT NULL,
    "owner_id" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "user_metadata" "jsonb"
);


ALTER TABLE "storage"."s3_multipart_uploads" OWNER TO "supabase_storage_admin";


CREATE TABLE IF NOT EXISTS "storage"."s3_multipart_uploads_parts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "upload_id" "text" NOT NULL,
    "size" bigint DEFAULT 0 NOT NULL,
    "part_number" integer NOT NULL,
    "bucket_id" "text" NOT NULL,
    "key" "text" NOT NULL COLLATE "pg_catalog"."C",
    "etag" "text" NOT NULL,
    "owner_id" "text",
    "version" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "storage"."s3_multipart_uploads_parts" OWNER TO "supabase_storage_admin";


CREATE TABLE IF NOT EXISTS "storage"."vector_indexes" (
    "id" "text" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL COLLATE "pg_catalog"."C",
    "bucket_id" "text" NOT NULL,
    "data_type" "text" NOT NULL,
    "dimension" integer NOT NULL,
    "distance_metric" "text" NOT NULL,
    "metadata_configuration" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "storage"."vector_indexes" OWNER TO "supabase_storage_admin";


ALTER TABLE ONLY "auth"."refresh_tokens" ALTER COLUMN "id" SET DEFAULT "nextval"('"auth"."refresh_tokens_id_seq"'::"regclass");



ALTER TABLE ONLY "auth"."mfa_amr_claims"
    ADD CONSTRAINT "amr_id_pk" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."audit_log_entries"
    ADD CONSTRAINT "audit_log_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."custom_oauth_providers"
    ADD CONSTRAINT "custom_oauth_providers_identifier_key" UNIQUE ("identifier");



ALTER TABLE ONLY "auth"."custom_oauth_providers"
    ADD CONSTRAINT "custom_oauth_providers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."flow_state"
    ADD CONSTRAINT "flow_state_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."identities"
    ADD CONSTRAINT "identities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."identities"
    ADD CONSTRAINT "identities_provider_id_provider_unique" UNIQUE ("provider_id", "provider");



ALTER TABLE ONLY "auth"."instances"
    ADD CONSTRAINT "instances_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."mfa_amr_claims"
    ADD CONSTRAINT "mfa_amr_claims_session_id_authentication_method_pkey" UNIQUE ("session_id", "authentication_method");



ALTER TABLE ONLY "auth"."mfa_challenges"
    ADD CONSTRAINT "mfa_challenges_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."mfa_factors"
    ADD CONSTRAINT "mfa_factors_last_challenged_at_key" UNIQUE ("last_challenged_at");



ALTER TABLE ONLY "auth"."mfa_factors"
    ADD CONSTRAINT "mfa_factors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."oauth_authorizations"
    ADD CONSTRAINT "oauth_authorizations_authorization_code_key" UNIQUE ("authorization_code");



ALTER TABLE ONLY "auth"."oauth_authorizations"
    ADD CONSTRAINT "oauth_authorizations_authorization_id_key" UNIQUE ("authorization_id");



ALTER TABLE ONLY "auth"."oauth_authorizations"
    ADD CONSTRAINT "oauth_authorizations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."oauth_client_states"
    ADD CONSTRAINT "oauth_client_states_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."oauth_clients"
    ADD CONSTRAINT "oauth_clients_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."oauth_consents"
    ADD CONSTRAINT "oauth_consents_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."oauth_consents"
    ADD CONSTRAINT "oauth_consents_user_client_unique" UNIQUE ("user_id", "client_id");



ALTER TABLE ONLY "auth"."one_time_tokens"
    ADD CONSTRAINT "one_time_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."refresh_tokens"
    ADD CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."refresh_tokens"
    ADD CONSTRAINT "refresh_tokens_token_unique" UNIQUE ("token");



ALTER TABLE ONLY "auth"."saml_providers"
    ADD CONSTRAINT "saml_providers_entity_id_key" UNIQUE ("entity_id");



ALTER TABLE ONLY "auth"."saml_providers"
    ADD CONSTRAINT "saml_providers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."saml_relay_states"
    ADD CONSTRAINT "saml_relay_states_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."schema_migrations"
    ADD CONSTRAINT "schema_migrations_pkey" PRIMARY KEY ("version");



ALTER TABLE ONLY "auth"."sessions"
    ADD CONSTRAINT "sessions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."sso_domains"
    ADD CONSTRAINT "sso_domains_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."sso_providers"
    ADD CONSTRAINT "sso_providers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "auth"."users"
    ADD CONSTRAINT "users_phone_key" UNIQUE ("phone");



ALTER TABLE ONLY "auth"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."acceptance_criteria"
    ADD CONSTRAINT "acceptance_criteria_milestone_id_seq_key" UNIQUE ("milestone_id", "seq");



ALTER TABLE ONLY "public"."acceptance_criteria"
    ADD CONSTRAINT "acceptance_criteria_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."achievements"
    ADD CONSTRAINT "achievements_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."achievements"
    ADD CONSTRAINT "achievements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."auto_resolutions"
    ADD CONSTRAINT "auto_resolutions_dispute_id_key" UNIQUE ("dispute_id");



ALTER TABLE ONLY "public"."auto_resolutions"
    ADD CONSTRAINT "auto_resolutions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."badges"
    ADD CONSTRAINT "badges_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."badges"
    ADD CONSTRAINT "badges_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."change_requests"
    ADD CONSTRAINT "change_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_event_registrations"
    ADD CONSTRAINT "community_event_registrations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_events"
    ADD CONSTRAINT "community_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."consensus_records"
    ADD CONSTRAINT "consensus_records_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_contract_id_user_id_key" UNIQUE ("contract_id", "user_id");



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."deliverables"
    ADD CONSTRAINT "deliverables_milestone_id_version_key" UNIQUE ("milestone_id", "version");



ALTER TABLE ONLY "public"."deliverables"
    ADD CONSTRAINT "deliverables_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."dispute_messages"
    ADD CONSTRAINT "dispute_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."disputes"
    ADD CONSTRAINT "disputes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."escrow_transactions"
    ADD CONSTRAINT "escrow_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."freelancer_stats"
    ADD CONSTRAINT "freelancer_stats_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."knowledge_article_feedback"
    ADD CONSTRAINT "knowledge_article_feedback_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."knowledge_article_relations"
    ADD CONSTRAINT "knowledge_article_relations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."knowledge_articles"
    ADD CONSTRAINT "knowledge_articles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."knowledge_articles"
    ADD CONSTRAINT "knowledge_articles_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."kyc_verifications"
    ADD CONSTRAINT "kyc_verifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."leaderboard_snapshots"
    ADD CONSTRAINT "leaderboard_snapshots_period_type_period_start_leaderboard__key" UNIQUE ("period_type", "period_start", "leaderboard_type");



ALTER TABLE ONLY "public"."leaderboard_snapshots"
    ADD CONSTRAINT "leaderboard_snapshots_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."learning_progress"
    ADD CONSTRAINT "learning_progress_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."learning_resources"
    ADD CONSTRAINT "learning_resources_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mbti_progress"
    ADD CONSTRAINT "mbti_progress_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mbti_progress"
    ADD CONSTRAINT "mbti_progress_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."mbti_questions"
    ADD CONSTRAINT "mbti_questions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mbti_questions"
    ADD CONSTRAINT "mbti_questions_question_number_key" UNIQUE ("question_number");



ALTER TABLE ONLY "public"."mbti_results"
    ADD CONSTRAINT "mbti_results_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."milestone_templates"
    ADD CONSTRAINT "milestone_templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."milestones"
    ADD CONSTRAINT "milestones_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."milestones"
    ADD CONSTRAINT "milestones_project_id_seq_key" UNIQUE ("project_id", "seq");



ALTER TABLE ONLY "public"."notification_settings"
    ADD CONSTRAINT "notification_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_settings"
    ADD CONSTRAINT "notification_settings_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payout_settings"
    ADD CONSTRAINT "payout_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."poc_conversions"
    ADD CONSTRAINT "poc_conversions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."price_predictions"
    ADD CONSTRAINT "price_predictions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."privacy_settings"
    ADD CONSTRAINT "privacy_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."privacy_settings"
    ADD CONSTRAINT "privacy_settings_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."project_categories"
    ADD CONSTRAINT "project_categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."project_categories"
    ADD CONSTRAINT "project_categories_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."project_skills"
    ADD CONSTRAINT "project_skills_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."project_skills"
    ADD CONSTRAINT "project_skills_project_id_skill_id_key" UNIQUE ("project_id", "skill_id");



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rating_history"
    ADD CONSTRAINT "rating_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."rp_history"
    ADD CONSTRAINT "rp_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."service_settings"
    ADD CONSTRAINT "service_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."service_settings"
    ADD CONSTRAINT "service_settings_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."skills"
    ADD CONSTRAINT "skills_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."skills"
    ADD CONSTRAINT "skills_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spec_template_questions"
    ADD CONSTRAINT "spec_template_questions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spec_template_questions"
    ADD CONSTRAINT "spec_template_questions_template_id_seq_key" UNIQUE ("template_id", "seq");



ALTER TABLE ONLY "public"."spec_templates"
    ADD CONSTRAINT "spec_templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."specs"
    ADD CONSTRAINT "specs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."specs"
    ADD CONSTRAINT "specs_project_id_version_key" UNIQUE ("project_id", "version");



ALTER TABLE ONLY "public"."team_members"
    ADD CONSTRAINT "team_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."team_members"
    ADD CONSTRAINT "team_members_team_id_user_id_key" UNIQUE ("team_id", "user_id");



ALTER TABLE ONLY "public"."team_stats"
    ADD CONSTRAINT "team_stats_pkey" PRIMARY KEY ("team_id");



ALTER TABLE ONLY "public"."teams"
    ADD CONSTRAINT "teams_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."knowledge_article_relations"
    ADD CONSTRAINT "unique_article_relation" UNIQUE ("article_id", "related_article_id");



ALTER TABLE ONLY "public"."community_event_registrations"
    ADD CONSTRAINT "unique_event_registration" UNIQUE ("event_id", "user_id");



ALTER TABLE ONLY "public"."knowledge_article_feedback"
    ADD CONSTRAINT "unique_user_article_feedback" UNIQUE ("user_id", "article_id");



ALTER TABLE ONLY "public"."learning_progress"
    ADD CONSTRAINT "unique_user_resource" UNIQUE ("user_id", "resource_id");



ALTER TABLE ONLY "public"."user_achievements"
    ADD CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_achievements"
    ADD CONSTRAINT "user_achievements_user_id_achievement_id_key" UNIQUE ("user_id", "achievement_id");



ALTER TABLE ONLY "public"."user_activity_logs"
    ADD CONSTRAINT "user_activity_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_badges"
    ADD CONSTRAINT "user_badges_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_badges"
    ADD CONSTRAINT "user_badges_user_id_badge_id_key" UNIQUE ("user_id", "badge_id");



ALTER TABLE ONLY "public"."user_login_logs"
    ADD CONSTRAINT "user_login_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_portfolio_items"
    ADD CONSTRAINT "user_portfolio_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_ratings"
    ADD CONSTRAINT "user_ratings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_ratings"
    ADD CONSTRAINT "user_ratings_project_id_from_user_id_to_user_id_key" UNIQUE ("project_id", "from_user_id", "to_user_id");



ALTER TABLE ONLY "public"."user_skills"
    ADD CONSTRAINT "user_skills_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_skills"
    ADD CONSTRAINT "user_skills_user_id_skill_id_key" UNIQUE ("user_id", "skill_id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_clerk_user_id_key" UNIQUE ("clerk_user_id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."buckets_analytics"
    ADD CONSTRAINT "buckets_analytics_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."buckets"
    ADD CONSTRAINT "buckets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."buckets_vectors"
    ADD CONSTRAINT "buckets_vectors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."migrations"
    ADD CONSTRAINT "migrations_name_key" UNIQUE ("name");



ALTER TABLE ONLY "storage"."migrations"
    ADD CONSTRAINT "migrations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."objects"
    ADD CONSTRAINT "objects_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."s3_multipart_uploads_parts"
    ADD CONSTRAINT "s3_multipart_uploads_parts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."s3_multipart_uploads"
    ADD CONSTRAINT "s3_multipart_uploads_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "storage"."vector_indexes"
    ADD CONSTRAINT "vector_indexes_pkey" PRIMARY KEY ("id");



CREATE INDEX "audit_logs_instance_id_idx" ON "auth"."audit_log_entries" USING "btree" ("instance_id");



CREATE UNIQUE INDEX "confirmation_token_idx" ON "auth"."users" USING "btree" ("confirmation_token") WHERE (("confirmation_token")::"text" !~ '^[0-9 ]*$'::"text");



CREATE INDEX "custom_oauth_providers_created_at_idx" ON "auth"."custom_oauth_providers" USING "btree" ("created_at");



CREATE INDEX "custom_oauth_providers_enabled_idx" ON "auth"."custom_oauth_providers" USING "btree" ("enabled");



CREATE INDEX "custom_oauth_providers_identifier_idx" ON "auth"."custom_oauth_providers" USING "btree" ("identifier");



CREATE INDEX "custom_oauth_providers_provider_type_idx" ON "auth"."custom_oauth_providers" USING "btree" ("provider_type");



CREATE UNIQUE INDEX "email_change_token_current_idx" ON "auth"."users" USING "btree" ("email_change_token_current") WHERE (("email_change_token_current")::"text" !~ '^[0-9 ]*$'::"text");



CREATE UNIQUE INDEX "email_change_token_new_idx" ON "auth"."users" USING "btree" ("email_change_token_new") WHERE (("email_change_token_new")::"text" !~ '^[0-9 ]*$'::"text");



CREATE INDEX "factor_id_created_at_idx" ON "auth"."mfa_factors" USING "btree" ("user_id", "created_at");



CREATE INDEX "flow_state_created_at_idx" ON "auth"."flow_state" USING "btree" ("created_at" DESC);



CREATE INDEX "identities_email_idx" ON "auth"."identities" USING "btree" ("email" "text_pattern_ops");



COMMENT ON INDEX "auth"."identities_email_idx" IS 'Auth: Ensures indexed queries on the email column';



CREATE INDEX "identities_user_id_idx" ON "auth"."identities" USING "btree" ("user_id");



CREATE INDEX "idx_auth_code" ON "auth"."flow_state" USING "btree" ("auth_code");



CREATE INDEX "idx_oauth_client_states_created_at" ON "auth"."oauth_client_states" USING "btree" ("created_at");



CREATE INDEX "idx_user_id_auth_method" ON "auth"."flow_state" USING "btree" ("user_id", "authentication_method");



CREATE INDEX "mfa_challenge_created_at_idx" ON "auth"."mfa_challenges" USING "btree" ("created_at" DESC);



CREATE UNIQUE INDEX "mfa_factors_user_friendly_name_unique" ON "auth"."mfa_factors" USING "btree" ("friendly_name", "user_id") WHERE (TRIM(BOTH FROM "friendly_name") <> ''::"text");



CREATE INDEX "mfa_factors_user_id_idx" ON "auth"."mfa_factors" USING "btree" ("user_id");



CREATE INDEX "oauth_auth_pending_exp_idx" ON "auth"."oauth_authorizations" USING "btree" ("expires_at") WHERE ("status" = 'pending'::"auth"."oauth_authorization_status");



CREATE INDEX "oauth_clients_deleted_at_idx" ON "auth"."oauth_clients" USING "btree" ("deleted_at");



CREATE INDEX "oauth_consents_active_client_idx" ON "auth"."oauth_consents" USING "btree" ("client_id") WHERE ("revoked_at" IS NULL);



CREATE INDEX "oauth_consents_active_user_client_idx" ON "auth"."oauth_consents" USING "btree" ("user_id", "client_id") WHERE ("revoked_at" IS NULL);



CREATE INDEX "oauth_consents_user_order_idx" ON "auth"."oauth_consents" USING "btree" ("user_id", "granted_at" DESC);



CREATE INDEX "one_time_tokens_relates_to_hash_idx" ON "auth"."one_time_tokens" USING "hash" ("relates_to");



CREATE INDEX "one_time_tokens_token_hash_hash_idx" ON "auth"."one_time_tokens" USING "hash" ("token_hash");



CREATE UNIQUE INDEX "one_time_tokens_user_id_token_type_key" ON "auth"."one_time_tokens" USING "btree" ("user_id", "token_type");



CREATE UNIQUE INDEX "reauthentication_token_idx" ON "auth"."users" USING "btree" ("reauthentication_token") WHERE (("reauthentication_token")::"text" !~ '^[0-9 ]*$'::"text");



CREATE UNIQUE INDEX "recovery_token_idx" ON "auth"."users" USING "btree" ("recovery_token") WHERE (("recovery_token")::"text" !~ '^[0-9 ]*$'::"text");



CREATE INDEX "refresh_tokens_instance_id_idx" ON "auth"."refresh_tokens" USING "btree" ("instance_id");



CREATE INDEX "refresh_tokens_instance_id_user_id_idx" ON "auth"."refresh_tokens" USING "btree" ("instance_id", "user_id");



CREATE INDEX "refresh_tokens_parent_idx" ON "auth"."refresh_tokens" USING "btree" ("parent");



CREATE INDEX "refresh_tokens_session_id_revoked_idx" ON "auth"."refresh_tokens" USING "btree" ("session_id", "revoked");



CREATE INDEX "refresh_tokens_updated_at_idx" ON "auth"."refresh_tokens" USING "btree" ("updated_at" DESC);



CREATE INDEX "saml_providers_sso_provider_id_idx" ON "auth"."saml_providers" USING "btree" ("sso_provider_id");



CREATE INDEX "saml_relay_states_created_at_idx" ON "auth"."saml_relay_states" USING "btree" ("created_at" DESC);



CREATE INDEX "saml_relay_states_for_email_idx" ON "auth"."saml_relay_states" USING "btree" ("for_email");



CREATE INDEX "saml_relay_states_sso_provider_id_idx" ON "auth"."saml_relay_states" USING "btree" ("sso_provider_id");



CREATE INDEX "sessions_not_after_idx" ON "auth"."sessions" USING "btree" ("not_after" DESC);



CREATE INDEX "sessions_oauth_client_id_idx" ON "auth"."sessions" USING "btree" ("oauth_client_id");



CREATE INDEX "sessions_user_id_idx" ON "auth"."sessions" USING "btree" ("user_id");



CREATE UNIQUE INDEX "sso_domains_domain_idx" ON "auth"."sso_domains" USING "btree" ("lower"("domain"));



CREATE INDEX "sso_domains_sso_provider_id_idx" ON "auth"."sso_domains" USING "btree" ("sso_provider_id");



CREATE UNIQUE INDEX "sso_providers_resource_id_idx" ON "auth"."sso_providers" USING "btree" ("lower"("resource_id"));



CREATE INDEX "sso_providers_resource_id_pattern_idx" ON "auth"."sso_providers" USING "btree" ("resource_id" "text_pattern_ops");



CREATE UNIQUE INDEX "unique_phone_factor_per_user" ON "auth"."mfa_factors" USING "btree" ("user_id", "phone");



CREATE INDEX "user_id_created_at_idx" ON "auth"."sessions" USING "btree" ("user_id", "created_at");



CREATE UNIQUE INDEX "users_email_partial_key" ON "auth"."users" USING "btree" ("email") WHERE ("is_sso_user" = false);



COMMENT ON INDEX "auth"."users_email_partial_key" IS 'Auth: A partial unique index that applies only when is_sso_user is false';



CREATE INDEX "users_instance_id_email_idx" ON "auth"."users" USING "btree" ("instance_id", "lower"(("email")::"text"));



CREATE INDEX "users_instance_id_idx" ON "auth"."users" USING "btree" ("instance_id");



CREATE INDEX "users_is_anonymous_idx" ON "auth"."users" USING "btree" ("is_anonymous");



CREATE INDEX "idx_acceptance_criteria_is_met" ON "public"."acceptance_criteria" USING "btree" ("is_met");



CREATE INDEX "idx_acceptance_criteria_milestone" ON "public"."acceptance_criteria" USING "btree" ("milestone_id");



CREATE INDEX "idx_achievements_category" ON "public"."achievements" USING "btree" ("category");



CREATE INDEX "idx_activity_logs_action" ON "public"."user_activity_logs" USING "btree" ("action_type");



CREATE INDEX "idx_activity_logs_resource" ON "public"."user_activity_logs" USING "btree" ("resource_type", "resource_id");



CREATE INDEX "idx_activity_logs_user" ON "public"."user_activity_logs" USING "btree" ("user_id", "created_at" DESC);



CREATE INDEX "idx_ai_generations_created" ON "public"."ai_generations" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_ai_generations_job_type" ON "public"."ai_generations" USING "btree" ("job_type");



CREATE INDEX "idx_ai_generations_project" ON "public"."ai_generations" USING "btree" ("project_id");



CREATE INDEX "idx_ai_generations_requested_by" ON "public"."ai_generations" USING "btree" ("requested_by");



CREATE INDEX "idx_ai_generations_status" ON "public"."ai_generations" USING "btree" ("status");



CREATE INDEX "idx_attachments_attachable" ON "public"."attachments" USING "btree" ("attachable_type", "attachable_id");



CREATE INDEX "idx_attachments_sha256" ON "public"."attachments" USING "btree" ("sha256") WHERE ("sha256" IS NOT NULL);



CREATE INDEX "idx_attachments_uploaded_by" ON "public"."attachments" USING "btree" ("uploaded_by");



CREATE INDEX "idx_audit_logs_action" ON "public"."audit_logs" USING "btree" ("action");



CREATE INDEX "idx_audit_logs_actor" ON "public"."audit_logs" USING "btree" ("actor_user_id");



CREATE INDEX "idx_audit_logs_created" ON "public"."audit_logs" USING "btree" ("created_at");



CREATE INDEX "idx_audit_logs_project" ON "public"."audit_logs" USING "btree" ("project_id");



CREATE INDEX "idx_auto_resolutions_dispute" ON "public"."auto_resolutions" USING "btree" ("dispute_id");



CREATE INDEX "idx_auto_resolutions_trigger" ON "public"."auto_resolutions" USING "btree" ("trigger_type");



CREATE INDEX "idx_categories_active" ON "public"."project_categories" USING "btree" ("is_active") WHERE ("is_active" = true);



CREATE INDEX "idx_categories_parent" ON "public"."project_categories" USING "btree" ("parent_id");



CREATE INDEX "idx_categories_slug" ON "public"."project_categories" USING "btree" ("slug");



CREATE INDEX "idx_change_requests_project" ON "public"."change_requests" USING "btree" ("project_id");



CREATE INDEX "idx_change_requests_status" ON "public"."change_requests" USING "btree" ("status");



CREATE INDEX "idx_consensus_project" ON "public"."consensus_records" USING "btree" ("project_id");



CREATE INDEX "idx_consensus_records_content_hash" ON "public"."consensus_records" USING "btree" ("content_hash");



CREATE INDEX "idx_contract_signatures_contract" ON "public"."contract_signatures" USING "btree" ("contract_id");



CREATE INDEX "idx_contract_signatures_doc_hash" ON "public"."contract_signatures" USING "btree" ("doc_hash") WHERE ("doc_hash" IS NOT NULL);



CREATE INDEX "idx_contracts_final_doc_hash" ON "public"."contracts" USING "btree" ("final_doc_hash") WHERE ("final_doc_hash" IS NOT NULL);



CREATE INDEX "idx_contracts_project" ON "public"."contracts" USING "btree" ("project_id");



CREATE INDEX "idx_contracts_status" ON "public"."contracts" USING "btree" ("status");



CREATE INDEX "idx_deliverables_attachment" ON "public"."deliverables" USING "btree" ("attachment_id");



CREATE INDEX "idx_deliverables_milestone" ON "public"."deliverables" USING "btree" ("milestone_id");



CREATE INDEX "idx_dispute_messages_dispute" ON "public"."dispute_messages" USING "btree" ("dispute_id");



CREATE INDEX "idx_disputes_assigned_to" ON "public"."disputes" USING "btree" ("assigned_to");



CREATE UNIQUE INDEX "idx_disputes_open_unique" ON "public"."disputes" USING "btree" ("project_id", COALESCE("milestone_id", '00000000-0000-0000-0000-000000000000'::"uuid")) WHERE ("status" <> ALL (ARRAY['resolved'::"public"."dispute_status_enum", 'closed'::"public"."dispute_status_enum"]));



CREATE INDEX "idx_disputes_project" ON "public"."disputes" USING "btree" ("project_id");



CREATE INDEX "idx_disputes_status" ON "public"."disputes" USING "btree" ("status");



CREATE INDEX "idx_escrow_milestone" ON "public"."escrow_transactions" USING "btree" ("milestone_id");



CREATE INDEX "idx_escrow_provider_intent" ON "public"."escrow_transactions" USING "btree" ("provider_intent_id");



CREATE INDEX "idx_escrow_status" ON "public"."escrow_transactions" USING "btree" ("status");



CREATE INDEX "idx_kyc_status" ON "public"."kyc_verifications" USING "btree" ("status");



CREATE INDEX "idx_kyc_user_id" ON "public"."kyc_verifications" USING "btree" ("user_id");



CREATE INDEX "idx_leaderboard_period" ON "public"."leaderboard_snapshots" USING "btree" ("period_type", "period_start" DESC);



CREATE INDEX "idx_login_logs_ip" ON "public"."user_login_logs" USING "btree" ("ip_address");



CREATE INDEX "idx_login_logs_suspicious" ON "public"."user_login_logs" USING "btree" ("is_suspicious") WHERE ("is_suspicious" = true);



CREATE INDEX "idx_login_logs_user" ON "public"."user_login_logs" USING "btree" ("user_id");



CREATE INDEX "idx_login_logs_user_time" ON "public"."user_login_logs" USING "btree" ("user_id", "login_at" DESC);



CREATE INDEX "idx_messages_is_read" ON "public"."messages" USING "btree" ("recipient_id", "is_read") WHERE ("is_read" = false);



CREATE INDEX "idx_messages_project" ON "public"."messages" USING "btree" ("project_id");



CREATE INDEX "idx_messages_recipient" ON "public"."messages" USING "btree" ("recipient_id");



CREATE INDEX "idx_messages_sender" ON "public"."messages" USING "btree" ("sender_id");



CREATE INDEX "idx_milestones_project" ON "public"."milestones" USING "btree" ("project_id");



CREATE INDEX "idx_milestones_status" ON "public"."milestones" USING "btree" ("status");



CREATE INDEX "idx_notification_settings_user" ON "public"."notification_settings" USING "btree" ("user_id");



CREATE INDEX "idx_notifications_is_read" ON "public"."notifications" USING "btree" ("user_id", "is_read") WHERE ("is_read" = false);



CREATE INDEX "idx_notifications_type" ON "public"."notifications" USING "btree" ("type");



CREATE INDEX "idx_notifications_user" ON "public"."notifications" USING "btree" ("user_id");



CREATE INDEX "idx_payout_user" ON "public"."payout_settings" USING "btree" ("user_id");



CREATE INDEX "idx_poc_conversions_full_project" ON "public"."poc_conversions" USING "btree" ("full_project_id");



CREATE INDEX "idx_poc_conversions_poc_project" ON "public"."poc_conversions" USING "btree" ("poc_project_id");



CREATE INDEX "idx_portfolio_skill" ON "public"."user_portfolio_items" USING "btree" ("primary_skill_id");



CREATE INDEX "idx_portfolio_user" ON "public"."user_portfolio_items" USING "btree" ("user_id") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_price_predictions_created" ON "public"."price_predictions" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_price_predictions_model" ON "public"."price_predictions" USING "btree" ("model_name");



CREATE INDEX "idx_price_predictions_project" ON "public"."price_predictions" USING "btree" ("project_id");



CREATE INDEX "idx_privacy_settings_user" ON "public"."privacy_settings" USING "btree" ("user_id");



CREATE INDEX "idx_privacy_settings_visibility" ON "public"."privacy_settings" USING "btree" ("profile_visibility");



CREATE INDEX "idx_project_skills_project" ON "public"."project_skills" USING "btree" ("project_id");



CREATE INDEX "idx_project_skills_skill" ON "public"."project_skills" USING "btree" ("skill_id");



CREATE INDEX "idx_projects_category" ON "public"."projects" USING "btree" ("category_id");



CREATE INDEX "idx_projects_client" ON "public"."projects" USING "btree" ("client_id");



CREATE INDEX "idx_projects_freelancer" ON "public"."projects" USING "btree" ("freelancer_id");



CREATE INDEX "idx_projects_is_poc" ON "public"."projects" USING "btree" ("is_poc");



CREATE INDEX "idx_projects_status" ON "public"."projects" USING "btree" ("status") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_projects_team" ON "public"."projects" USING "btree" ("team_id");



CREATE INDEX "idx_quotes_freelancer" ON "public"."quotes" USING "btree" ("freelancer_id");



CREATE INDEX "idx_quotes_project" ON "public"."quotes" USING "btree" ("project_id");



CREATE INDEX "idx_quotes_status" ON "public"."quotes" USING "btree" ("status");



CREATE INDEX "idx_quotes_team" ON "public"."quotes" USING "btree" ("team_id");



CREATE INDEX "idx_rating_history_snapshot" ON "public"."rating_history" USING "btree" ("snapshot_at" DESC);



CREATE INDEX "idx_rating_history_user" ON "public"."rating_history" USING "btree" ("user_id");



CREATE INDEX "idx_ratings_overall" ON "public"."user_ratings" USING "btree" ("overall_rating");



CREATE INDEX "idx_ratings_project" ON "public"."user_ratings" USING "btree" ("project_id");



CREATE INDEX "idx_ratings_to_user" ON "public"."user_ratings" USING "btree" ("to_user_id") WHERE ("is_public" = true);



CREATE INDEX "idx_rp_history_created" ON "public"."rp_history" USING "btree" ("created_at");



CREATE INDEX "idx_rp_history_user" ON "public"."rp_history" USING "btree" ("user_id");



CREATE INDEX "idx_service_settings_availability" ON "public"."service_settings" USING "btree" ("availability") WHERE ("availability" = 'available'::"text");



CREATE INDEX "idx_service_settings_user" ON "public"."service_settings" USING "btree" ("user_id");



CREATE INDEX "idx_skills_category" ON "public"."skills" USING "btree" ("category");



CREATE INDEX "idx_skills_user_count" ON "public"."skills" USING "btree" ("user_count" DESC);



CREATE INDEX "idx_skills_verified" ON "public"."skills" USING "btree" ("is_verified") WHERE ("is_verified" = true);



CREATE INDEX "idx_spec_questions_template" ON "public"."spec_template_questions" USING "btree" ("template_id");



CREATE INDEX "idx_spec_templates_category" ON "public"."spec_templates" USING "btree" ("category_id");



CREATE INDEX "idx_specs_content_hash" ON "public"."specs" USING "btree" ("content_hash") WHERE ("content_hash" IS NOT NULL);



CREATE INDEX "idx_specs_project" ON "public"."specs" USING "btree" ("project_id");



CREATE INDEX "idx_team_members_team" ON "public"."team_members" USING "btree" ("team_id");



CREATE INDEX "idx_team_members_user" ON "public"."team_members" USING "btree" ("user_id");



CREATE INDEX "idx_teams_owner" ON "public"."teams" USING "btree" ("owner_id");



CREATE INDEX "idx_teams_verified" ON "public"."teams" USING "btree" ("is_verified") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_user_achievements_completed" ON "public"."user_achievements" USING "btree" ("is_completed");



CREATE INDEX "idx_user_achievements_user" ON "public"."user_achievements" USING "btree" ("user_id");



CREATE INDEX "idx_user_badges_user" ON "public"."user_badges" USING "btree" ("user_id");



CREATE INDEX "idx_user_skills_skill" ON "public"."user_skills" USING "btree" ("skill_id");



CREATE INDEX "idx_user_skills_user" ON "public"."user_skills" USING "btree" ("user_id");



CREATE INDEX "idx_users_active" ON "public"."users" USING "btree" ("is_active") WHERE (("is_active" = true) AND ("deleted_at" IS NULL));



CREATE INDEX "idx_users_clerk_id" ON "public"."users" USING "btree" ("clerk_user_id");



CREATE INDEX "idx_users_email" ON "public"."users" USING "btree" ("email");



CREATE INDEX "idx_users_identity_type" ON "public"."users" USING "btree" ("identity_type") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_users_kyc_status" ON "public"."users" USING "btree" ("kyc_status");



CREATE UNIQUE INDEX "uq_deliverables_latest_per_milestone" ON "public"."deliverables" USING "btree" ("milestone_id") WHERE ("is_latest" = true);



CREATE UNIQUE INDEX "bname" ON "storage"."buckets" USING "btree" ("name");



CREATE UNIQUE INDEX "bucketid_objname" ON "storage"."objects" USING "btree" ("bucket_id", "name");



CREATE UNIQUE INDEX "buckets_analytics_unique_name_idx" ON "storage"."buckets_analytics" USING "btree" ("name") WHERE ("deleted_at" IS NULL);



CREATE INDEX "idx_multipart_uploads_list" ON "storage"."s3_multipart_uploads" USING "btree" ("bucket_id", "key", "created_at");



CREATE INDEX "idx_objects_bucket_id_name" ON "storage"."objects" USING "btree" ("bucket_id", "name" COLLATE "C");



CREATE INDEX "idx_objects_bucket_id_name_lower" ON "storage"."objects" USING "btree" ("bucket_id", "lower"("name") COLLATE "C");



CREATE INDEX "name_prefix_search" ON "storage"."objects" USING "btree" ("name" "text_pattern_ops");



CREATE UNIQUE INDEX "vector_indexes_name_bucket_id_idx" ON "storage"."vector_indexes" USING "btree" ("name", "bucket_id");



CREATE OR REPLACE TRIGGER "calculate_poc_discount" BEFORE INSERT OR UPDATE ON "public"."poc_conversions" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_calculate_poc_discount"();



CREATE OR REPLACE TRIGGER "check_suspicious_login" BEFORE INSERT ON "public"."user_login_logs" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_check_suspicious_login"();



CREATE OR REPLACE TRIGGER "ensure_hybrid_on_project_create" AFTER INSERT ON "public"."projects" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_ensure_hybrid_identity"();



CREATE OR REPLACE TRIGGER "set_audit_log_hash" BEFORE INSERT ON "public"."audit_logs" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_audit_log_hash"();



CREATE OR REPLACE TRIGGER "set_users_updated_at" BEFORE UPDATE ON "public"."users" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_set_updated_at"();



CREATE OR REPLACE TRIGGER "trg_audit_no_delete" BEFORE DELETE ON "public"."audit_logs" FOR EACH ROW EXECUTE FUNCTION "public"."forbid_audit_logs_mutation"();



CREATE OR REPLACE TRIGGER "trg_audit_no_update" BEFORE UPDATE ON "public"."audit_logs" FOR EACH ROW EXECUTE FUNCTION "public"."forbid_audit_logs_mutation"();



CREATE OR REPLACE TRIGGER "trg_contracts_auto_hash" BEFORE INSERT OR UPDATE ON "public"."contracts" FOR EACH ROW EXECUTE FUNCTION "public"."trg_contracts_auto_hash"();



CREATE OR REPLACE TRIGGER "trg_deliverables_set_latest" BEFORE INSERT ON "public"."deliverables" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_deliverables_set_latest"();



CREATE OR REPLACE TRIGGER "trg_forbid_contract_tampering" BEFORE UPDATE ON "public"."contracts" FOR EACH ROW EXECUTE FUNCTION "public"."trg_forbid_finalized_contract_mutation"();



CREATE OR REPLACE TRIGGER "trg_forbid_spec_mutation" BEFORE UPDATE ON "public"."specs" FOR EACH ROW EXECUTE FUNCTION "public"."trg_forbid_active_spec_mutation"();



CREATE OR REPLACE TRIGGER "trg_signature_record_hash" BEFORE INSERT ON "public"."contract_signatures" FOR EACH ROW EXECUTE FUNCTION "public"."trg_signature_record_contract_hash"();



CREATE OR REPLACE TRIGGER "trg_specs_auto_hash" BEFORE INSERT OR UPDATE ON "public"."specs" FOR EACH ROW EXECUTE FUNCTION "public"."trg_specs_auto_hash"();



CREATE OR REPLACE TRIGGER "trigger_create_notification_settings" AFTER INSERT ON "public"."users" FOR EACH ROW EXECUTE FUNCTION "public"."create_notification_settings_for_user"();



CREATE OR REPLACE TRIGGER "update_community_events_updated_at" BEFORE UPDATE ON "public"."community_events" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_freelancer_kpi" BEFORE INSERT OR UPDATE ON "public"."freelancer_stats" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_freelancer_kpi"();



CREATE OR REPLACE TRIGGER "update_knowledge_articles_updated_at" BEFORE UPDATE ON "public"."knowledge_articles" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_learning_progress_updated_at" BEFORE UPDATE ON "public"."learning_progress" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_learning_resources_updated_at" BEFORE UPDATE ON "public"."learning_resources" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_mbti_progress_updated_at" BEFORE UPDATE ON "public"."mbti_progress" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_skill_user_counts" AFTER INSERT OR DELETE ON "public"."user_skills" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_skill_counts"();



CREATE OR REPLACE TRIGGER "update_team_member_count" AFTER INSERT OR DELETE OR UPDATE ON "public"."team_members" FOR EACH ROW EXECUTE FUNCTION "public"."trigger_update_team_member_count"();



CREATE OR REPLACE TRIGGER "enforce_bucket_name_length_trigger" BEFORE INSERT OR UPDATE OF "name" ON "storage"."buckets" FOR EACH ROW EXECUTE FUNCTION "storage"."enforce_bucket_name_length"();



CREATE OR REPLACE TRIGGER "protect_buckets_delete" BEFORE DELETE ON "storage"."buckets" FOR EACH STATEMENT EXECUTE FUNCTION "storage"."protect_delete"();



CREATE OR REPLACE TRIGGER "protect_objects_delete" BEFORE DELETE ON "storage"."objects" FOR EACH STATEMENT EXECUTE FUNCTION "storage"."protect_delete"();



CREATE OR REPLACE TRIGGER "update_objects_updated_at" BEFORE UPDATE ON "storage"."objects" FOR EACH ROW EXECUTE FUNCTION "storage"."update_updated_at_column"();



ALTER TABLE ONLY "auth"."identities"
    ADD CONSTRAINT "identities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."mfa_amr_claims"
    ADD CONSTRAINT "mfa_amr_claims_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "auth"."sessions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."mfa_challenges"
    ADD CONSTRAINT "mfa_challenges_auth_factor_id_fkey" FOREIGN KEY ("factor_id") REFERENCES "auth"."mfa_factors"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."mfa_factors"
    ADD CONSTRAINT "mfa_factors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."oauth_authorizations"
    ADD CONSTRAINT "oauth_authorizations_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "auth"."oauth_clients"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."oauth_authorizations"
    ADD CONSTRAINT "oauth_authorizations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."oauth_consents"
    ADD CONSTRAINT "oauth_consents_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "auth"."oauth_clients"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."oauth_consents"
    ADD CONSTRAINT "oauth_consents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."one_time_tokens"
    ADD CONSTRAINT "one_time_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."refresh_tokens"
    ADD CONSTRAINT "refresh_tokens_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "auth"."sessions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."saml_providers"
    ADD CONSTRAINT "saml_providers_sso_provider_id_fkey" FOREIGN KEY ("sso_provider_id") REFERENCES "auth"."sso_providers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."saml_relay_states"
    ADD CONSTRAINT "saml_relay_states_flow_state_id_fkey" FOREIGN KEY ("flow_state_id") REFERENCES "auth"."flow_state"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."saml_relay_states"
    ADD CONSTRAINT "saml_relay_states_sso_provider_id_fkey" FOREIGN KEY ("sso_provider_id") REFERENCES "auth"."sso_providers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."sessions"
    ADD CONSTRAINT "sessions_oauth_client_id_fkey" FOREIGN KEY ("oauth_client_id") REFERENCES "auth"."oauth_clients"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."sessions"
    ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "auth"."sso_domains"
    ADD CONSTRAINT "sso_domains_sso_provider_id_fkey" FOREIGN KEY ("sso_provider_id") REFERENCES "auth"."sso_providers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."acceptance_criteria"
    ADD CONSTRAINT "acceptance_criteria_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."acceptance_criteria"
    ADD CONSTRAINT "acceptance_criteria_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_linked_contract_id_fkey" FOREIGN KEY ("linked_contract_id") REFERENCES "public"."contracts"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_linked_spec_id_fkey" FOREIGN KEY ("linked_spec_id") REFERENCES "public"."specs"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."ai_generations"
    ADD CONSTRAINT "ai_generations_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."attachments"
    ADD CONSTRAINT "attachments_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."auto_resolutions"
    ADD CONSTRAINT "auto_resolutions_dispute_id_fkey" FOREIGN KEY ("dispute_id") REFERENCES "public"."disputes"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."auto_resolutions"
    ADD CONSTRAINT "auto_resolutions_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."auto_resolutions"
    ADD CONSTRAINT "auto_resolutions_overridden_by_fkey" FOREIGN KEY ("overridden_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."change_requests"
    ADD CONSTRAINT "change_requests_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."change_requests"
    ADD CONSTRAINT "change_requests_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."change_requests"
    ADD CONSTRAINT "change_requests_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."change_requests"
    ADD CONSTRAINT "change_requests_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."community_event_registrations"
    ADD CONSTRAINT "community_event_registrations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."community_events"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."consensus_records"
    ADD CONSTRAINT "consensus_records_confirmer_id_fkey" FOREIGN KEY ("confirmer_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."consensus_records"
    ADD CONSTRAINT "consensus_records_initiator_id_fkey" FOREIGN KEY ("initiator_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."consensus_records"
    ADD CONSTRAINT "consensus_records_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."consensus_records"
    ADD CONSTRAINT "consensus_records_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."deliverables"
    ADD CONSTRAINT "deliverables_attachment_id_fkey" FOREIGN KEY ("attachment_id") REFERENCES "public"."attachments"("id");



ALTER TABLE ONLY "public"."deliverables"
    ADD CONSTRAINT "deliverables_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."deliverables"
    ADD CONSTRAINT "deliverables_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."dispute_messages"
    ADD CONSTRAINT "dispute_messages_dispute_id_fkey" FOREIGN KEY ("dispute_id") REFERENCES "public"."disputes"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."dispute_messages"
    ADD CONSTRAINT "dispute_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."disputes"
    ADD CONSTRAINT "disputes_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."disputes"
    ADD CONSTRAINT "disputes_initiated_by_fkey" FOREIGN KEY ("initiated_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."disputes"
    ADD CONSTRAINT "disputes_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."disputes"
    ADD CONSTRAINT "disputes_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."escrow_transactions"
    ADD CONSTRAINT "escrow_transactions_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestones"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."knowledge_article_feedback"
    ADD CONSTRAINT "fk_feedback_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."learning_progress"
    ADD CONSTRAINT "fk_learning_progress_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."mbti_progress"
    ADD CONSTRAINT "fk_mbti_progress_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."mbti_results"
    ADD CONSTRAINT "fk_mbti_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "fk_projects_accepted_quote" FOREIGN KEY ("accepted_quote_id") REFERENCES "public"."quotes"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "fk_projects_template" FOREIGN KEY ("template_id") REFERENCES "public"."milestone_templates"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."community_event_registrations"
    ADD CONSTRAINT "fk_registration_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."freelancer_stats"
    ADD CONSTRAINT "freelancer_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."knowledge_article_feedback"
    ADD CONSTRAINT "knowledge_article_feedback_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "public"."knowledge_articles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."knowledge_article_relations"
    ADD CONSTRAINT "knowledge_article_relations_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "public"."knowledge_articles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."knowledge_article_relations"
    ADD CONSTRAINT "knowledge_article_relations_related_article_id_fkey" FOREIGN KEY ("related_article_id") REFERENCES "public"."knowledge_articles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."kyc_verifications"
    ADD CONSTRAINT "kyc_verifications_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."kyc_verifications"
    ADD CONSTRAINT "kyc_verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."learning_progress"
    ADD CONSTRAINT "learning_progress_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "public"."learning_resources"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."milestone_templates"
    ADD CONSTRAINT "milestone_templates_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."milestones"
    ADD CONSTRAINT "milestones_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notification_settings"
    ADD CONSTRAINT "notification_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payout_settings"
    ADD CONSTRAINT "payout_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."poc_conversions"
    ADD CONSTRAINT "poc_conversions_full_project_id_fkey" FOREIGN KEY ("full_project_id") REFERENCES "public"."projects"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."poc_conversions"
    ADD CONSTRAINT "poc_conversions_poc_project_id_fkey" FOREIGN KEY ("poc_project_id") REFERENCES "public"."projects"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."price_predictions"
    ADD CONSTRAINT "price_predictions_ai_generation_id_fkey" FOREIGN KEY ("ai_generation_id") REFERENCES "public"."ai_generations"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."price_predictions"
    ADD CONSTRAINT "price_predictions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."price_predictions"
    ADD CONSTRAINT "price_predictions_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."privacy_settings"
    ADD CONSTRAINT "privacy_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."project_categories"
    ADD CONSTRAINT "project_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."project_categories"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."project_skills"
    ADD CONSTRAINT "project_skills_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."project_skills"
    ADD CONSTRAINT "project_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."project_categories"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_freelancer_id_fkey" FOREIGN KEY ("freelancer_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_poc_parent_project_id_fkey" FOREIGN KEY ("poc_parent_project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."projects"
    ADD CONSTRAINT "projects_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_freelancer_id_fkey" FOREIGN KEY ("freelancer_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."rating_history"
    ADD CONSTRAINT "rating_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."rp_history"
    ADD CONSTRAINT "rp_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."service_settings"
    ADD CONSTRAINT "service_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spec_template_questions"
    ADD CONSTRAINT "spec_template_questions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "public"."spec_templates"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spec_templates"
    ADD CONSTRAINT "spec_templates_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."project_categories"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."spec_templates"
    ADD CONSTRAINT "spec_templates_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."specs"
    ADD CONSTRAINT "specs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "public"."specs"
    ADD CONSTRAINT "specs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."team_members"
    ADD CONSTRAINT "team_members_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."team_members"
    ADD CONSTRAINT "team_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."team_stats"
    ADD CONSTRAINT "team_stats_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."teams"
    ADD CONSTRAINT "teams_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."user_achievements"
    ADD CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_achievements"
    ADD CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_activity_logs"
    ADD CONSTRAINT "user_activity_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_badges"
    ADD CONSTRAINT "user_badges_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "public"."badges"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_badges"
    ADD CONSTRAINT "user_badges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_login_logs"
    ADD CONSTRAINT "user_login_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_portfolio_items"
    ADD CONSTRAINT "user_portfolio_items_primary_skill_id_fkey" FOREIGN KEY ("primary_skill_id") REFERENCES "public"."skills"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."user_portfolio_items"
    ADD CONSTRAINT "user_portfolio_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_ratings"
    ADD CONSTRAINT "user_ratings_from_user_id_fkey" FOREIGN KEY ("from_user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_ratings"
    ADD CONSTRAINT "user_ratings_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_ratings"
    ADD CONSTRAINT "user_ratings_to_user_id_fkey" FOREIGN KEY ("to_user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_skills"
    ADD CONSTRAINT "user_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."user_skills"
    ADD CONSTRAINT "user_skills_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_skills"
    ADD CONSTRAINT "user_skills_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id");



ALTER TABLE ONLY "storage"."objects"
    ADD CONSTRAINT "objects_bucketId_fkey" FOREIGN KEY ("bucket_id") REFERENCES "storage"."buckets"("id");



ALTER TABLE ONLY "storage"."s3_multipart_uploads"
    ADD CONSTRAINT "s3_multipart_uploads_bucket_id_fkey" FOREIGN KEY ("bucket_id") REFERENCES "storage"."buckets"("id");



ALTER TABLE ONLY "storage"."s3_multipart_uploads_parts"
    ADD CONSTRAINT "s3_multipart_uploads_parts_bucket_id_fkey" FOREIGN KEY ("bucket_id") REFERENCES "storage"."buckets"("id");



ALTER TABLE ONLY "storage"."s3_multipart_uploads_parts"
    ADD CONSTRAINT "s3_multipart_uploads_parts_upload_id_fkey" FOREIGN KEY ("upload_id") REFERENCES "storage"."s3_multipart_uploads"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "storage"."vector_indexes"
    ADD CONSTRAINT "vector_indexes_bucket_id_fkey" FOREIGN KEY ("bucket_id") REFERENCES "storage"."buckets_vectors"("id");



ALTER TABLE "auth"."audit_log_entries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."flow_state" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."identities" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."instances" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."mfa_amr_claims" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."mfa_challenges" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."mfa_factors" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."one_time_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."refresh_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."saml_providers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."saml_relay_states" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."schema_migrations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."sso_domains" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."sso_providers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "auth"."users" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "Authenticated users can view MBTI questions" ON "public"."mbti_questions" FOR SELECT USING (("public"."requesting_clerk_id"() IS NOT NULL));



CREATE POLICY "Authenticated users can view article relations" ON "public"."knowledge_article_relations" FOR SELECT USING (("public"."requesting_clerk_id"() IS NOT NULL));



CREATE POLICY "Authenticated users can view published events" ON "public"."community_events" FOR SELECT USING ((("is_published" = true) AND ("public"."requesting_clerk_id"() IS NOT NULL)));



CREATE POLICY "Authenticated users can view published knowledge articles" ON "public"."knowledge_articles" FOR SELECT USING ((("is_published" = true) AND ("public"."requesting_clerk_id"() IS NOT NULL)));



CREATE POLICY "Authenticated users can view published learning resources" ON "public"."learning_resources" FOR SELECT USING ((("is_published" = true) AND ("public"."requesting_clerk_id"() IS NOT NULL)));



CREATE POLICY "Dev Mode: All access by clerk_id" ON "public"."users" USING (true) WITH CHECK (true);



CREATE POLICY "Enable all for owners" ON "public"."users" TO "authenticated" USING (("clerk_user_id" = ("auth"."jwt"() ->> 'sub'::"text"))) WITH CHECK (("clerk_user_id" = ("auth"."jwt"() ->> 'sub'::"text")));



CREATE POLICY "Enable read access for all" ON "public"."users" FOR SELECT USING (true);



CREATE POLICY "Full access for authenticated users" ON "public"."users" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Users can insert own profile" ON "public"."users" FOR INSERT WITH CHECK ((("auth"."uid"())::"text" = "clerk_user_id"));



CREATE POLICY "Users can insert their own MBTI results" ON "public"."mbti_results" FOR INSERT WITH CHECK (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "Users can manage their own MBTI progress" ON "public"."mbti_progress" USING (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "Users can manage their own article feedback" ON "public"."knowledge_article_feedback" USING (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "Users can manage their own event registrations" ON "public"."community_event_registrations" USING (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "Users can manage their own learning progress" ON "public"."learning_progress" USING (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "Users can update own profile" ON "public"."users" FOR UPDATE USING ((("auth"."uid"())::"text" = "clerk_user_id"));



CREATE POLICY "Users can view own profile" ON "public"."users" FOR SELECT USING ((("auth"."uid"())::"text" = "clerk_user_id"));



CREATE POLICY "Users can view their own MBTI results" ON "public"."mbti_results" FOR SELECT USING (("public"."requesting_user_uuid"() = "user_id"));



CREATE POLICY "activity_logs_select" ON "public"."user_activity_logs" FOR SELECT USING (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."attachments" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "attachments_deny_delete" ON "public"."attachments" FOR DELETE USING (false);



CREATE POLICY "attachments_deny_insert" ON "public"."attachments" FOR INSERT WITH CHECK (false);



CREATE POLICY "attachments_deny_update" ON "public"."attachments" FOR UPDATE USING (false) WITH CHECK (false);



CREATE POLICY "attachments_select_comprehensive" ON "public"."attachments" FOR SELECT USING ((("uploaded_by" = "auth"."uid"()) OR (("attachable_type" = 'deliverable'::"text") AND ("attachable_id" IN ( SELECT "m"."id"
   FROM ("public"."milestones" "m"
     JOIN "public"."projects" "p" ON (("p"."id" = "m"."project_id")))
  WHERE (("p"."client_id" = "auth"."uid"()) OR ("p"."freelancer_id" = "auth"."uid"()) OR ("p"."team_id" IN ( SELECT "tm"."team_id"
           FROM "public"."team_members" "tm"
          WHERE (("tm"."user_id" = "auth"."uid"()) AND ("tm"."is_active" = true)))))))) OR (("attachable_type" = 'message'::"text") AND ("attachable_id" IN ( SELECT "messages"."id"
   FROM "public"."messages"
  WHERE (("messages"."sender_id" = "auth"."uid"()) OR ("messages"."recipient_id" = "auth"."uid"()))))) OR (("attachable_type" = 'dispute'::"text") AND ("attachable_id" IN ( SELECT "d"."id"
   FROM ("public"."disputes" "d"
     JOIN "public"."projects" "p" ON (("p"."id" = "d"."project_id")))
  WHERE (("p"."client_id" = "auth"."uid"()) OR ("p"."freelancer_id" = "auth"."uid"()) OR ("p"."team_id" IN ( SELECT "tm"."team_id"
           FROM "public"."team_members" "tm"
          WHERE (("tm"."user_id" = "auth"."uid"()) AND ("tm"."is_active" = true)))) OR ("d"."initiated_by" = "auth"."uid"()) OR ("d"."assigned_to" = "auth"."uid"()))))) OR (("attachable_type" = 'portfolio'::"text") AND ("attachable_id" IN ( SELECT "user_portfolio_items"."id"
   FROM "public"."user_portfolio_items"
  WHERE (("user_portfolio_items"."user_id" = "auth"."uid"()) OR (("user_portfolio_items"."is_visible" = true) AND ("user_portfolio_items"."deleted_at" IS NULL))))))));



COMMENT ON POLICY "attachments_select_comprehensive" ON "public"."attachments" IS 'Allow reading attachments based on attachable_type context: deliverables (project participants), messages (sender/recipient), disputes (participants), portfolio (owner/public)';



ALTER TABLE "public"."community_event_registrations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."community_events" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "consensus_deny_delete" ON "public"."consensus_records" FOR DELETE USING (false);



CREATE POLICY "consensus_deny_insert" ON "public"."consensus_records" FOR INSERT WITH CHECK (false);



CREATE POLICY "consensus_deny_update" ON "public"."consensus_records" FOR UPDATE USING (false) WITH CHECK (false);



ALTER TABLE "public"."consensus_records" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "consensus_select_participants" ON "public"."consensus_records" FOR SELECT USING (("project_id" IN ( SELECT "projects"."id"
   FROM "public"."projects"
  WHERE (("projects"."client_id" = "auth"."uid"()) OR ("projects"."freelancer_id" = "auth"."uid"()) OR ("projects"."team_id" IN ( SELECT "team_members"."team_id"
           FROM "public"."team_members"
          WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))))));



ALTER TABLE "public"."contract_signatures" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contract_signatures_deny_delete" ON "public"."contract_signatures" FOR DELETE USING (false);



CREATE POLICY "contract_signatures_deny_insert" ON "public"."contract_signatures" FOR INSERT WITH CHECK (false);



CREATE POLICY "contract_signatures_deny_update" ON "public"."contract_signatures" FOR UPDATE USING (false) WITH CHECK (false);



CREATE POLICY "contract_signatures_select_participants" ON "public"."contract_signatures" FOR SELECT USING (("contract_id" IN ( SELECT "c"."id"
   FROM ("public"."contracts" "c"
     JOIN "public"."projects" "p" ON (("p"."id" = "c"."project_id")))
  WHERE (("p"."client_id" = "auth"."uid"()) OR ("p"."freelancer_id" = "auth"."uid"()) OR ("p"."team_id" IN ( SELECT "tm"."team_id"
           FROM "public"."team_members" "tm"
          WHERE (("tm"."user_id" = "auth"."uid"()) AND ("tm"."is_active" = true))))))));



ALTER TABLE "public"."contracts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contracts_deny_delete" ON "public"."contracts" FOR DELETE USING (false);



CREATE POLICY "contracts_deny_insert" ON "public"."contracts" FOR INSERT WITH CHECK (false);



CREATE POLICY "contracts_deny_update" ON "public"."contracts" FOR UPDATE USING (false) WITH CHECK (false);



CREATE POLICY "contracts_select_participants" ON "public"."contracts" FOR SELECT USING (("project_id" IN ( SELECT "projects"."id"
   FROM "public"."projects"
  WHERE (("projects"."client_id" = "auth"."uid"()) OR ("projects"."freelancer_id" = "auth"."uid"()) OR ("projects"."team_id" IN ( SELECT "team_members"."team_id"
           FROM "public"."team_members"
          WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))))));



ALTER TABLE "public"."deliverables" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "deliverables_deny_delete" ON "public"."deliverables" FOR DELETE USING (false);



CREATE POLICY "deliverables_deny_insert" ON "public"."deliverables" FOR INSERT WITH CHECK (false);



CREATE POLICY "deliverables_deny_update" ON "public"."deliverables" FOR UPDATE USING (false) WITH CHECK (false);



CREATE POLICY "deliverables_select_participants" ON "public"."deliverables" FOR SELECT USING (("milestone_id" IN ( SELECT "m"."id"
   FROM ("public"."milestones" "m"
     JOIN "public"."projects" "p" ON (("p"."id" = "m"."project_id")))
  WHERE (("p"."client_id" = "auth"."uid"()) OR ("p"."freelancer_id" = "auth"."uid"()) OR ("p"."team_id" IN ( SELECT "tm"."team_id"
           FROM "public"."team_members" "tm"
          WHERE (("tm"."user_id" = "auth"."uid"()) AND ("tm"."is_active" = true))))))));



ALTER TABLE "public"."freelancer_stats" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."knowledge_article_feedback" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."knowledge_article_relations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."knowledge_articles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."learning_progress" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."learning_resources" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "login_logs_select" ON "public"."user_login_logs" FOR SELECT USING (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."mbti_progress" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."mbti_questions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."mbti_results" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "messages_insert" ON "public"."messages" FOR INSERT WITH CHECK (("sender_id" = "auth"."uid"()));



CREATE POLICY "messages_select" ON "public"."messages" FOR SELECT USING ((("sender_id" = "auth"."uid"()) OR ("recipient_id" = "auth"."uid"())));



CREATE POLICY "messages_update_read" ON "public"."messages" FOR UPDATE USING (("recipient_id" = "auth"."uid"())) WITH CHECK (("recipient_id" = "auth"."uid"()));



ALTER TABLE "public"."notification_settings" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "notification_settings_delete" ON "public"."notification_settings" FOR DELETE USING (("user_id" = "auth"."uid"()));



CREATE POLICY "notification_settings_insert" ON "public"."notification_settings" FOR INSERT WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "notification_settings_select" ON "public"."notification_settings" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "notification_settings_update" ON "public"."notification_settings" FOR UPDATE USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "notifications_select" ON "public"."notifications" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "portfolio_delete" ON "public"."user_portfolio_items" FOR DELETE USING (("user_id" = "auth"."uid"()));



CREATE POLICY "portfolio_insert" ON "public"."user_portfolio_items" FOR INSERT WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "portfolio_select" ON "public"."user_portfolio_items" FOR SELECT USING ((("user_id" = "auth"."uid"()) OR ("is_visible" = true)));



CREATE POLICY "portfolio_update" ON "public"."user_portfolio_items" FOR UPDATE USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."privacy_settings" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "privacy_settings_delete" ON "public"."privacy_settings" FOR DELETE USING (("user_id" = "auth"."uid"()));



CREATE POLICY "privacy_settings_insert" ON "public"."privacy_settings" FOR INSERT WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "privacy_settings_select" ON "public"."privacy_settings" FOR SELECT USING (("public"."requesting_user_id"() = ("user_id")::"text"));



CREATE POLICY "privacy_settings_update" ON "public"."privacy_settings" FOR UPDATE USING (("public"."requesting_user_id"() = ("user_id")::"text")) WITH CHECK (("public"."requesting_user_id"() = ("user_id")::"text"));



ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "projects_insert_client" ON "public"."projects" FOR INSERT WITH CHECK ((("public"."requesting_user_id"())::"uuid" = "client_id"));



CREATE POLICY "projects_select_participants" ON "public"."projects" FOR SELECT USING ((("client_id" = "auth"."uid"()) OR ("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))));



CREATE POLICY "projects_update_participants" ON "public"."projects" FOR UPDATE USING ((("client_id" = "auth"."uid"()) OR ("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true)))))) WITH CHECK ((("client_id" = "auth"."uid"()) OR ("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))));



ALTER TABLE "public"."quotes" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "quotes_insert_provider" ON "public"."quotes" FOR INSERT WITH CHECK ((("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))));



CREATE POLICY "quotes_select_relevant" ON "public"."quotes" FOR SELECT USING ((("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true)))) OR ("project_id" IN ( SELECT "projects"."id"
   FROM "public"."projects"
  WHERE ("projects"."client_id" = "auth"."uid"())))));



CREATE POLICY "quotes_update_provider" ON "public"."quotes" FOR UPDATE USING ((("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true)))))) WITH CHECK ((("freelancer_id" = "auth"."uid"()) OR ("team_id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))));



CREATE POLICY "ratings_select" ON "public"."user_ratings" FOR SELECT USING ((("from_user_id" = "auth"."uid"()) OR ("to_user_id" = "auth"."uid"()) OR ("is_public" = true)));



ALTER TABLE "public"."service_settings" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "service_settings_delete" ON "public"."service_settings" FOR DELETE USING (("user_id" = "auth"."uid"()));



CREATE POLICY "service_settings_insert" ON "public"."service_settings" FOR INSERT WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "service_settings_select" ON "public"."service_settings" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "service_settings_update" ON "public"."service_settings" FOR UPDATE USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."specs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "specs_deny_delete" ON "public"."specs" FOR DELETE USING (false);



CREATE POLICY "specs_deny_insert" ON "public"."specs" FOR INSERT WITH CHECK (false);



CREATE POLICY "specs_deny_update" ON "public"."specs" FOR UPDATE USING (false) WITH CHECK (false);



CREATE POLICY "specs_select_participants" ON "public"."specs" FOR SELECT USING (("project_id" IN ( SELECT "projects"."id"
   FROM "public"."projects"
  WHERE (("projects"."client_id" = "auth"."uid"()) OR ("projects"."freelancer_id" = "auth"."uid"()) OR ("projects"."team_id" IN ( SELECT "team_members"."team_id"
           FROM "public"."team_members"
          WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true))))))));



ALTER TABLE "public"."team_members" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "team_members_select_own" ON "public"."team_members" FOR SELECT USING (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."teams" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "teams_select_member" ON "public"."teams" FOR SELECT USING ((("id" IN ( SELECT "team_members"."team_id"
   FROM "public"."team_members"
  WHERE (("team_members"."user_id" = "auth"."uid"()) AND ("team_members"."is_active" = true)))) OR ("owner_id" = "auth"."uid"())));



ALTER TABLE "public"."user_activity_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_login_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_portfolio_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_ratings" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_skills" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "user_skills_delete" ON "public"."user_skills" FOR DELETE USING (("user_id" = "auth"."uid"()));



CREATE POLICY "user_skills_insert" ON "public"."user_skills" FOR INSERT WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "user_skills_select" ON "public"."user_skills" FOR SELECT USING (("user_id" = "auth"."uid"()));



CREATE POLICY "user_skills_update" ON "public"."user_skills" FOR UPDATE USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));



ALTER TABLE "storage"."buckets" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."buckets_analytics" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."buckets_vectors" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."migrations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."objects" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."s3_multipart_uploads" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."s3_multipart_uploads_parts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "storage"."vector_indexes" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "auth" TO "anon";
GRANT USAGE ON SCHEMA "auth" TO "authenticated";
GRANT USAGE ON SCHEMA "auth" TO "service_role";
GRANT ALL ON SCHEMA "auth" TO "supabase_auth_admin";
GRANT ALL ON SCHEMA "auth" TO "dashboard_user";
GRANT USAGE ON SCHEMA "auth" TO "postgres";



GRANT USAGE ON SCHEMA "extensions" TO "anon";
GRANT USAGE ON SCHEMA "extensions" TO "authenticated";
GRANT USAGE ON SCHEMA "extensions" TO "service_role";
GRANT ALL ON SCHEMA "extensions" TO "dashboard_user";



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT USAGE ON SCHEMA "storage" TO "postgres" WITH GRANT OPTION;
GRANT USAGE ON SCHEMA "storage" TO "anon";
GRANT USAGE ON SCHEMA "storage" TO "authenticated";
GRANT USAGE ON SCHEMA "storage" TO "service_role";
GRANT ALL ON SCHEMA "storage" TO "supabase_storage_admin" WITH GRANT OPTION;
GRANT ALL ON SCHEMA "storage" TO "dashboard_user";



GRANT ALL ON FUNCTION "auth"."email"() TO "dashboard_user";



GRANT ALL ON FUNCTION "auth"."jwt"() TO "postgres";
GRANT ALL ON FUNCTION "auth"."jwt"() TO "dashboard_user";



GRANT ALL ON FUNCTION "auth"."role"() TO "dashboard_user";



GRANT ALL ON FUNCTION "auth"."uid"() TO "dashboard_user";



REVOKE ALL ON FUNCTION "extensions"."grant_pg_cron_access"() FROM "supabase_admin";
GRANT ALL ON FUNCTION "extensions"."grant_pg_cron_access"() TO "supabase_admin" WITH GRANT OPTION;
GRANT ALL ON FUNCTION "extensions"."grant_pg_cron_access"() TO "dashboard_user";



GRANT ALL ON FUNCTION "extensions"."grant_pg_graphql_access"() TO "postgres" WITH GRANT OPTION;



REVOKE ALL ON FUNCTION "extensions"."grant_pg_net_access"() FROM "supabase_admin";
GRANT ALL ON FUNCTION "extensions"."grant_pg_net_access"() TO "supabase_admin" WITH GRANT OPTION;
GRANT ALL ON FUNCTION "extensions"."grant_pg_net_access"() TO "dashboard_user";



GRANT ALL ON FUNCTION "extensions"."pgrst_ddl_watch"() TO "postgres" WITH GRANT OPTION;



GRANT ALL ON FUNCTION "extensions"."pgrst_drop_watch"() TO "postgres" WITH GRANT OPTION;



GRANT ALL ON FUNCTION "extensions"."set_graphql_placeholder"() TO "postgres" WITH GRANT OPTION;



GRANT ALL ON FUNCTION "public"."accept_quote"("p_quote_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."accept_quote"("p_quote_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."accept_quote"("p_quote_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."audit_all_contract_signatures"() TO "anon";
GRANT ALL ON FUNCTION "public"."audit_all_contract_signatures"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."audit_all_contract_signatures"() TO "service_role";



GRANT ALL ON FUNCTION "public"."backfill_missing_hashes"() TO "anon";
GRANT ALL ON FUNCTION "public"."backfill_missing_hashes"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."backfill_missing_hashes"() TO "service_role";



GRANT ALL ON FUNCTION "public"."create_notification_settings_for_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."create_notification_settings_for_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."create_notification_settings_for_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."find_missing_hashes"() TO "anon";
GRANT ALL ON FUNCTION "public"."find_missing_hashes"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."find_missing_hashes"() TO "service_role";



GRANT ALL ON FUNCTION "public"."forbid_audit_logs_mutation"() TO "anon";
GRANT ALL ON FUNCTION "public"."forbid_audit_logs_mutation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."forbid_audit_logs_mutation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."requesting_clerk_id"() TO "anon";
GRANT ALL ON FUNCTION "public"."requesting_clerk_id"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."requesting_clerk_id"() TO "service_role";



GRANT ALL ON FUNCTION "public"."requesting_user_id"() TO "anon";
GRANT ALL ON FUNCTION "public"."requesting_user_id"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."requesting_user_id"() TO "service_role";



GRANT ALL ON FUNCTION "public"."requesting_user_uuid"() TO "anon";
GRANT ALL ON FUNCTION "public"."requesting_user_uuid"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."requesting_user_uuid"() TO "service_role";



GRANT ALL ON FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") TO "anon";
GRANT ALL ON FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."rpc_create_new_spec_version"("p_project_id" "uuid", "p_content_md" "text", "p_raw_data" "jsonb") TO "service_role";



GRANT ALL ON FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."rpc_create_spec_consensus"("p_project_id" "uuid", "p_spec_id" "uuid", "p_confirmer_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."rpc_sign_contract"("p_contract_id" "uuid", "p_signature_method" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."rpc_sign_contract"("p_contract_id" "uuid", "p_signature_method" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."rpc_sign_contract"("p_contract_id" "uuid", "p_signature_method" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."rpc_upload_deliverable_with_hash"("p_milestone_id" "uuid", "p_filename" "text", "p_file_size" bigint, "p_mime_type" "text", "p_storage_path" "text", "p_sha256" "text", "p_description" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_contracts_auto_hash"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_contracts_auto_hash"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_contracts_auto_hash"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_forbid_active_spec_mutation"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_forbid_active_spec_mutation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_forbid_active_spec_mutation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_forbid_finalized_contract_mutation"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_forbid_finalized_contract_mutation"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_forbid_finalized_contract_mutation"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_signature_record_contract_hash"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_signature_record_contract_hash"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_signature_record_contract_hash"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_specs_auto_hash"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_specs_auto_hash"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_specs_auto_hash"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_audit_log_hash"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_audit_log_hash"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_audit_log_hash"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_calculate_poc_discount"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_calculate_poc_discount"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_calculate_poc_discount"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_check_milestone_weights"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_check_milestone_weights"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_check_milestone_weights"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_check_suspicious_login"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_check_suspicious_login"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_check_suspicious_login"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_deliverables_set_latest"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_deliverables_set_latest"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_deliverables_set_latest"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_ensure_hybrid_identity"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_ensure_hybrid_identity"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_ensure_hybrid_identity"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_set_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_set_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_set_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_freelancer_kpi"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_freelancer_kpi"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_freelancer_kpi"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_skill_counts"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_skill_counts"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_skill_counts"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_update_team_member_count"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_update_team_member_count"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_update_team_member_count"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_user_profile"("p_display_name" "text", "p_bio" "text", "p_avatar_url" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."update_user_profile"("p_display_name" "text", "p_bio" "text", "p_avatar_url" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_user_profile"("p_display_name" "text", "p_bio" "text", "p_avatar_url" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."verify_contract_signatures"("p_contract_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."verify_contract_signatures"("p_contract_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."verify_contract_signatures"("p_contract_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."verify_deliverable_hash"("p_deliverable_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."verify_deliverable_hash"("p_deliverable_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."verify_deliverable_hash"("p_deliverable_id" "uuid") TO "service_role";



GRANT ALL ON TABLE "auth"."audit_log_entries" TO "dashboard_user";
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."audit_log_entries" TO "postgres";
GRANT SELECT ON TABLE "auth"."audit_log_entries" TO "postgres" WITH GRANT OPTION;



GRANT ALL ON TABLE "auth"."custom_oauth_providers" TO "postgres";
GRANT ALL ON TABLE "auth"."custom_oauth_providers" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."flow_state" TO "postgres";
GRANT SELECT ON TABLE "auth"."flow_state" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."flow_state" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."identities" TO "postgres";
GRANT SELECT ON TABLE "auth"."identities" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."identities" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."instances" TO "dashboard_user";
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."instances" TO "postgres";
GRANT SELECT ON TABLE "auth"."instances" TO "postgres" WITH GRANT OPTION;



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."mfa_amr_claims" TO "postgres";
GRANT SELECT ON TABLE "auth"."mfa_amr_claims" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."mfa_amr_claims" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."mfa_challenges" TO "postgres";
GRANT SELECT ON TABLE "auth"."mfa_challenges" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."mfa_challenges" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."mfa_factors" TO "postgres";
GRANT SELECT ON TABLE "auth"."mfa_factors" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."mfa_factors" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."oauth_authorizations" TO "postgres";
GRANT ALL ON TABLE "auth"."oauth_authorizations" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."oauth_client_states" TO "postgres";
GRANT ALL ON TABLE "auth"."oauth_client_states" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."oauth_clients" TO "postgres";
GRANT ALL ON TABLE "auth"."oauth_clients" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."oauth_consents" TO "postgres";
GRANT ALL ON TABLE "auth"."oauth_consents" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."one_time_tokens" TO "postgres";
GRANT SELECT ON TABLE "auth"."one_time_tokens" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."one_time_tokens" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."refresh_tokens" TO "dashboard_user";
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."refresh_tokens" TO "postgres";
GRANT SELECT ON TABLE "auth"."refresh_tokens" TO "postgres" WITH GRANT OPTION;



GRANT ALL ON SEQUENCE "auth"."refresh_tokens_id_seq" TO "dashboard_user";
GRANT ALL ON SEQUENCE "auth"."refresh_tokens_id_seq" TO "postgres";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."saml_providers" TO "postgres";
GRANT SELECT ON TABLE "auth"."saml_providers" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."saml_providers" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."saml_relay_states" TO "postgres";
GRANT SELECT ON TABLE "auth"."saml_relay_states" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."saml_relay_states" TO "dashboard_user";



GRANT SELECT ON TABLE "auth"."schema_migrations" TO "postgres" WITH GRANT OPTION;



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."sessions" TO "postgres";
GRANT SELECT ON TABLE "auth"."sessions" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."sessions" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."sso_domains" TO "postgres";
GRANT SELECT ON TABLE "auth"."sso_domains" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."sso_domains" TO "dashboard_user";



GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."sso_providers" TO "postgres";
GRANT SELECT ON TABLE "auth"."sso_providers" TO "postgres" WITH GRANT OPTION;
GRANT ALL ON TABLE "auth"."sso_providers" TO "dashboard_user";



GRANT ALL ON TABLE "auth"."users" TO "dashboard_user";
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE "auth"."users" TO "postgres";
GRANT SELECT ON TABLE "auth"."users" TO "postgres" WITH GRANT OPTION;



GRANT ALL ON TABLE "public"."acceptance_criteria" TO "anon";
GRANT ALL ON TABLE "public"."acceptance_criteria" TO "authenticated";
GRANT ALL ON TABLE "public"."acceptance_criteria" TO "service_role";



GRANT ALL ON TABLE "public"."achievements" TO "anon";
GRANT ALL ON TABLE "public"."achievements" TO "authenticated";
GRANT ALL ON TABLE "public"."achievements" TO "service_role";



GRANT ALL ON TABLE "public"."ai_generations" TO "anon";
GRANT ALL ON TABLE "public"."ai_generations" TO "authenticated";
GRANT ALL ON TABLE "public"."ai_generations" TO "service_role";



GRANT ALL ON TABLE "public"."attachments" TO "anon";
GRANT ALL ON TABLE "public"."attachments" TO "authenticated";
GRANT ALL ON TABLE "public"."attachments" TO "service_role";



GRANT ALL ON TABLE "public"."audit_logs" TO "anon";
GRANT ALL ON TABLE "public"."audit_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."audit_logs" TO "service_role";



GRANT ALL ON SEQUENCE "public"."audit_logs_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."audit_logs_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."audit_logs_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."auto_resolutions" TO "anon";
GRANT ALL ON TABLE "public"."auto_resolutions" TO "authenticated";
GRANT ALL ON TABLE "public"."auto_resolutions" TO "service_role";



GRANT ALL ON TABLE "public"."badges" TO "anon";
GRANT ALL ON TABLE "public"."badges" TO "authenticated";
GRANT ALL ON TABLE "public"."badges" TO "service_role";



GRANT ALL ON TABLE "public"."change_requests" TO "anon";
GRANT ALL ON TABLE "public"."change_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."change_requests" TO "service_role";



GRANT ALL ON TABLE "public"."community_event_registrations" TO "anon";
GRANT ALL ON TABLE "public"."community_event_registrations" TO "authenticated";
GRANT ALL ON TABLE "public"."community_event_registrations" TO "service_role";



GRANT ALL ON TABLE "public"."community_events" TO "anon";
GRANT ALL ON TABLE "public"."community_events" TO "authenticated";
GRANT ALL ON TABLE "public"."community_events" TO "service_role";



GRANT ALL ON TABLE "public"."consensus_records" TO "anon";
GRANT ALL ON TABLE "public"."consensus_records" TO "authenticated";
GRANT ALL ON TABLE "public"."consensus_records" TO "service_role";



GRANT ALL ON TABLE "public"."contract_signatures" TO "anon";
GRANT ALL ON TABLE "public"."contract_signatures" TO "authenticated";
GRANT ALL ON TABLE "public"."contract_signatures" TO "service_role";



GRANT ALL ON TABLE "public"."contracts" TO "anon";
GRANT ALL ON TABLE "public"."contracts" TO "authenticated";
GRANT ALL ON TABLE "public"."contracts" TO "service_role";



GRANT ALL ON TABLE "public"."deliverables" TO "anon";
GRANT ALL ON TABLE "public"."deliverables" TO "authenticated";
GRANT ALL ON TABLE "public"."deliverables" TO "service_role";



GRANT ALL ON TABLE "public"."dispute_messages" TO "anon";
GRANT ALL ON TABLE "public"."dispute_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."dispute_messages" TO "service_role";



GRANT ALL ON TABLE "public"."disputes" TO "anon";
GRANT ALL ON TABLE "public"."disputes" TO "authenticated";
GRANT ALL ON TABLE "public"."disputes" TO "service_role";



GRANT ALL ON TABLE "public"."escrow_transactions" TO "anon";
GRANT ALL ON TABLE "public"."escrow_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."escrow_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."freelancer_stats" TO "anon";
GRANT ALL ON TABLE "public"."freelancer_stats" TO "authenticated";
GRANT ALL ON TABLE "public"."freelancer_stats" TO "service_role";



GRANT ALL ON TABLE "public"."knowledge_article_feedback" TO "anon";
GRANT ALL ON TABLE "public"."knowledge_article_feedback" TO "authenticated";
GRANT ALL ON TABLE "public"."knowledge_article_feedback" TO "service_role";



GRANT ALL ON TABLE "public"."knowledge_article_relations" TO "anon";
GRANT ALL ON TABLE "public"."knowledge_article_relations" TO "authenticated";
GRANT ALL ON TABLE "public"."knowledge_article_relations" TO "service_role";



GRANT ALL ON TABLE "public"."knowledge_articles" TO "anon";
GRANT ALL ON TABLE "public"."knowledge_articles" TO "authenticated";
GRANT ALL ON TABLE "public"."knowledge_articles" TO "service_role";



GRANT ALL ON TABLE "public"."kyc_verifications" TO "anon";
GRANT ALL ON TABLE "public"."kyc_verifications" TO "authenticated";
GRANT ALL ON TABLE "public"."kyc_verifications" TO "service_role";



GRANT ALL ON TABLE "public"."leaderboard_snapshots" TO "anon";
GRANT ALL ON TABLE "public"."leaderboard_snapshots" TO "authenticated";
GRANT ALL ON TABLE "public"."leaderboard_snapshots" TO "service_role";



GRANT ALL ON SEQUENCE "public"."leaderboard_snapshots_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."leaderboard_snapshots_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."leaderboard_snapshots_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."learning_progress" TO "anon";
GRANT ALL ON TABLE "public"."learning_progress" TO "authenticated";
GRANT ALL ON TABLE "public"."learning_progress" TO "service_role";



GRANT ALL ON TABLE "public"."learning_resources" TO "anon";
GRANT ALL ON TABLE "public"."learning_resources" TO "authenticated";
GRANT ALL ON TABLE "public"."learning_resources" TO "service_role";



GRANT ALL ON TABLE "public"."mbti_progress" TO "anon";
GRANT ALL ON TABLE "public"."mbti_progress" TO "authenticated";
GRANT ALL ON TABLE "public"."mbti_progress" TO "service_role";



GRANT ALL ON TABLE "public"."mbti_questions" TO "anon";
GRANT ALL ON TABLE "public"."mbti_questions" TO "authenticated";
GRANT ALL ON TABLE "public"."mbti_questions" TO "service_role";



GRANT ALL ON TABLE "public"."mbti_results" TO "anon";
GRANT ALL ON TABLE "public"."mbti_results" TO "authenticated";
GRANT ALL ON TABLE "public"."mbti_results" TO "service_role";



GRANT ALL ON TABLE "public"."messages" TO "anon";
GRANT ALL ON TABLE "public"."messages" TO "authenticated";
GRANT ALL ON TABLE "public"."messages" TO "service_role";



GRANT ALL ON TABLE "public"."milestone_templates" TO "anon";
GRANT ALL ON TABLE "public"."milestone_templates" TO "authenticated";
GRANT ALL ON TABLE "public"."milestone_templates" TO "service_role";



GRANT ALL ON TABLE "public"."milestones" TO "anon";
GRANT ALL ON TABLE "public"."milestones" TO "authenticated";
GRANT ALL ON TABLE "public"."milestones" TO "service_role";



GRANT ALL ON TABLE "public"."notification_settings" TO "anon";
GRANT ALL ON TABLE "public"."notification_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."notification_settings" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."payout_settings" TO "anon";
GRANT ALL ON TABLE "public"."payout_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."payout_settings" TO "service_role";



GRANT ALL ON TABLE "public"."poc_conversions" TO "anon";
GRANT ALL ON TABLE "public"."poc_conversions" TO "authenticated";
GRANT ALL ON TABLE "public"."poc_conversions" TO "service_role";



GRANT ALL ON TABLE "public"."price_predictions" TO "anon";
GRANT ALL ON TABLE "public"."price_predictions" TO "authenticated";
GRANT ALL ON TABLE "public"."price_predictions" TO "service_role";



GRANT ALL ON TABLE "public"."privacy_settings" TO "anon";
GRANT ALL ON TABLE "public"."privacy_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."privacy_settings" TO "service_role";



GRANT ALL ON TABLE "public"."project_categories" TO "anon";
GRANT ALL ON TABLE "public"."project_categories" TO "authenticated";
GRANT ALL ON TABLE "public"."project_categories" TO "service_role";



GRANT ALL ON SEQUENCE "public"."project_categories_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."project_categories_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."project_categories_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."project_skills" TO "anon";
GRANT ALL ON TABLE "public"."project_skills" TO "authenticated";
GRANT ALL ON TABLE "public"."project_skills" TO "service_role";



GRANT ALL ON SEQUENCE "public"."project_skills_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."project_skills_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."project_skills_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."projects" TO "anon";
GRANT ALL ON TABLE "public"."projects" TO "authenticated";
GRANT ALL ON TABLE "public"."projects" TO "service_role";



GRANT ALL ON TABLE "public"."quotes" TO "anon";
GRANT ALL ON TABLE "public"."quotes" TO "authenticated";
GRANT ALL ON TABLE "public"."quotes" TO "service_role";



GRANT ALL ON TABLE "public"."rating_history" TO "anon";
GRANT ALL ON TABLE "public"."rating_history" TO "authenticated";
GRANT ALL ON TABLE "public"."rating_history" TO "service_role";



GRANT ALL ON SEQUENCE "public"."rating_history_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."rating_history_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."rating_history_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."rp_history" TO "anon";
GRANT ALL ON TABLE "public"."rp_history" TO "authenticated";
GRANT ALL ON TABLE "public"."rp_history" TO "service_role";



GRANT ALL ON TABLE "public"."service_settings" TO "anon";
GRANT ALL ON TABLE "public"."service_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."service_settings" TO "service_role";



GRANT ALL ON TABLE "public"."skills" TO "anon";
GRANT ALL ON TABLE "public"."skills" TO "authenticated";
GRANT ALL ON TABLE "public"."skills" TO "service_role";



GRANT ALL ON SEQUENCE "public"."skills_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."skills_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."skills_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."spec_template_questions" TO "anon";
GRANT ALL ON TABLE "public"."spec_template_questions" TO "authenticated";
GRANT ALL ON TABLE "public"."spec_template_questions" TO "service_role";



GRANT ALL ON TABLE "public"."spec_templates" TO "anon";
GRANT ALL ON TABLE "public"."spec_templates" TO "authenticated";
GRANT ALL ON TABLE "public"."spec_templates" TO "service_role";



GRANT ALL ON TABLE "public"."specs" TO "anon";
GRANT ALL ON TABLE "public"."specs" TO "authenticated";
GRANT ALL ON TABLE "public"."specs" TO "service_role";



GRANT ALL ON TABLE "public"."team_members" TO "anon";
GRANT ALL ON TABLE "public"."team_members" TO "authenticated";
GRANT ALL ON TABLE "public"."team_members" TO "service_role";



GRANT ALL ON TABLE "public"."team_stats" TO "anon";
GRANT ALL ON TABLE "public"."team_stats" TO "authenticated";
GRANT ALL ON TABLE "public"."team_stats" TO "service_role";



GRANT ALL ON TABLE "public"."teams" TO "anon";
GRANT ALL ON TABLE "public"."teams" TO "authenticated";
GRANT ALL ON TABLE "public"."teams" TO "service_role";



GRANT ALL ON TABLE "public"."user_achievements" TO "anon";
GRANT ALL ON TABLE "public"."user_achievements" TO "authenticated";
GRANT ALL ON TABLE "public"."user_achievements" TO "service_role";



GRANT ALL ON TABLE "public"."user_activity_logs" TO "anon";
GRANT ALL ON TABLE "public"."user_activity_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."user_activity_logs" TO "service_role";



GRANT ALL ON SEQUENCE "public"."user_activity_logs_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."user_activity_logs_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."user_activity_logs_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."user_badges" TO "anon";
GRANT ALL ON TABLE "public"."user_badges" TO "authenticated";
GRANT ALL ON TABLE "public"."user_badges" TO "service_role";



GRANT ALL ON TABLE "public"."user_login_logs" TO "anon";
GRANT ALL ON TABLE "public"."user_login_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."user_login_logs" TO "service_role";



GRANT ALL ON TABLE "public"."user_portfolio_items" TO "anon";
GRANT ALL ON TABLE "public"."user_portfolio_items" TO "authenticated";
GRANT ALL ON TABLE "public"."user_portfolio_items" TO "service_role";



GRANT ALL ON TABLE "public"."user_ratings" TO "anon";
GRANT ALL ON TABLE "public"."user_ratings" TO "authenticated";
GRANT ALL ON TABLE "public"."user_ratings" TO "service_role";



GRANT ALL ON TABLE "public"."user_skills" TO "anon";
GRANT ALL ON TABLE "public"."user_skills" TO "authenticated";
GRANT ALL ON TABLE "public"."user_skills" TO "service_role";



GRANT ALL ON SEQUENCE "public"."user_skills_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."user_skills_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."user_skills_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";



GRANT ALL ON TABLE "public"."v_contract_signature_mismatches" TO "anon";
GRANT ALL ON TABLE "public"."v_contract_signature_mismatches" TO "authenticated";
GRANT ALL ON TABLE "public"."v_contract_signature_mismatches" TO "service_role";



GRANT ALL ON TABLE "public"."v_unverified_deliverables" TO "anon";
GRANT ALL ON TABLE "public"."v_unverified_deliverables" TO "authenticated";
GRANT ALL ON TABLE "public"."v_unverified_deliverables" TO "service_role";



GRANT ALL ON TABLE "public"."v_security_alerts" TO "anon";
GRANT ALL ON TABLE "public"."v_security_alerts" TO "authenticated";
GRANT ALL ON TABLE "public"."v_security_alerts" TO "service_role";



REVOKE ALL ON TABLE "storage"."buckets" FROM "supabase_storage_admin";
GRANT ALL ON TABLE "storage"."buckets" TO "supabase_storage_admin" WITH GRANT OPTION;
GRANT ALL ON TABLE "storage"."buckets" TO "service_role";
GRANT ALL ON TABLE "storage"."buckets" TO "authenticated";
GRANT ALL ON TABLE "storage"."buckets" TO "anon";
GRANT ALL ON TABLE "storage"."buckets" TO "postgres" WITH GRANT OPTION;



GRANT ALL ON TABLE "storage"."buckets_analytics" TO "service_role";
GRANT ALL ON TABLE "storage"."buckets_analytics" TO "authenticated";
GRANT ALL ON TABLE "storage"."buckets_analytics" TO "anon";



GRANT SELECT ON TABLE "storage"."buckets_vectors" TO "service_role";
GRANT SELECT ON TABLE "storage"."buckets_vectors" TO "authenticated";
GRANT SELECT ON TABLE "storage"."buckets_vectors" TO "anon";



REVOKE ALL ON TABLE "storage"."objects" FROM "supabase_storage_admin";
GRANT ALL ON TABLE "storage"."objects" TO "supabase_storage_admin" WITH GRANT OPTION;
GRANT ALL ON TABLE "storage"."objects" TO "service_role";
GRANT ALL ON TABLE "storage"."objects" TO "authenticated";
GRANT ALL ON TABLE "storage"."objects" TO "anon";
GRANT ALL ON TABLE "storage"."objects" TO "postgres" WITH GRANT OPTION;



GRANT ALL ON TABLE "storage"."s3_multipart_uploads" TO "service_role";
GRANT SELECT ON TABLE "storage"."s3_multipart_uploads" TO "authenticated";
GRANT SELECT ON TABLE "storage"."s3_multipart_uploads" TO "anon";



GRANT ALL ON TABLE "storage"."s3_multipart_uploads_parts" TO "service_role";
GRANT SELECT ON TABLE "storage"."s3_multipart_uploads_parts" TO "authenticated";
GRANT SELECT ON TABLE "storage"."s3_multipart_uploads_parts" TO "anon";



GRANT SELECT ON TABLE "storage"."vector_indexes" TO "service_role";
GRANT SELECT ON TABLE "storage"."vector_indexes" TO "authenticated";
GRANT SELECT ON TABLE "storage"."vector_indexes" TO "anon";



ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON SEQUENCES TO "dashboard_user";



ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON FUNCTIONS TO "dashboard_user";



ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_auth_admin" IN SCHEMA "auth" GRANT ALL ON TABLES TO "dashboard_user";












ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON SEQUENCES TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON FUNCTIONS TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "storage" GRANT ALL ON TABLES TO "service_role";




