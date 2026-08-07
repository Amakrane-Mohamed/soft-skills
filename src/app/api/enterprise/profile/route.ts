import { NextResponse } from "next/server";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import {
  mergeEnterpriseSettings,
  parseEnterpriseSettings,
  type EnterpriseSettings,
} from "@/lib/enterprise/enterprise-settings";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import {
  mergeCompanyProfileExtended,
  parseCompanyProfileExtended,
  type CompanyProfileExtended,
} from "@/lib/onboarding/company-profile-extended";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    company_profile?: Partial<CompanyProfilePayload>;
    company_profile_extended?: Partial<CompanyProfileExtended>;
    enterprise_settings?: Partial<{
      notifications: Partial<EnterpriseSettings["notifications"]>;
      privacy: Partial<EnterpriseSettings["privacy"]>;
      preferences: Partial<EnterpriseSettings["preferences"]>;
      security: Partial<EnterpriseSettings["security"]>;
      account: Partial<EnterpriseSettings["account"]>;
    }>;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const currentProfile = parseCompanyProfileFromMetadata(user.user_metadata?.company_profile);
  const currentExt = parseCompanyProfileExtended(user.user_metadata?.company_profile_extended);

  const nextProfile =
    body.company_profile && typeof body.company_profile === "object"
      ? { ...currentProfile, ...body.company_profile }
      : currentProfile;

  const nextExt =
    body.company_profile_extended && typeof body.company_profile_extended === "object"
      ? mergeCompanyProfileExtended(currentExt, body.company_profile_extended)
      : currentExt;

  const currentSettings = parseEnterpriseSettings(user.user_metadata?.enterprise_settings);
  let nextSettings =
    body.enterprise_settings && typeof body.enterprise_settings === "object"
      ? mergeEnterpriseSettings(currentSettings, body.enterprise_settings)
      : currentSettings;

  const contractStatus = await getEnterpriseContractStatus(supabase, user.id);
  const canPublish = contractStatus === "validated";
  if (!canPublish) {
    nextSettings = {
      ...nextSettings,
      privacy: {
        ...nextSettings.privacy,
        profileVisible: false,
        showActiveOffers: false,
        autoMatching: false,
        shareDataWithCandidates: false,
      },
    };
  }

  const { error } = await supabase.auth.updateUser({
    data: {
      company_profile: nextProfile,
      company_profile_extended: nextExt,
      enterprise_settings: nextSettings,
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    company_profile: nextProfile,
    company_profile_extended: nextExt,
    enterprise_settings: nextSettings,
  });
}
