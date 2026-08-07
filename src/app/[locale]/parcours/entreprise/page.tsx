import Link from "next/link";
import { Urbanist } from "next/font/google";
import { ProfileAvatarCircle } from "@/components/ui/profile-avatar-circle";
import { EnterpriseHomeClient } from "@/components/parcours/enterprise-home-client";
import { EnterprisePendingValidationCard } from "@/components/parcours/enterprise-pending-validation-card";
import { getEnterpriseContractStatus } from "@/lib/enterprise/contract-validation";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export default async function ParcoursEntreprisePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const profile = parseCompanyProfileFromMetadata(user?.user_metadata?.company_profile);

  const isCompanyAccount = user?.user_metadata?.role === "company";
  const contractStatus =
    user && isCompanyAccount ? await getEnterpriseContractStatus(supabase, user.id) : null;
  const showPendingValidationCard = isCompanyAccount && contractStatus !== "validated";

  const companyName =
    profile.companyName.trim().length > 0
      ? profile.companyName.trim()
      : locale === "en"
        ? "Company"
        : "Entreprise";

  const displayEmail =
    profile.contactEmail.trim().length > 0
      ? profile.contactEmail.trim()
      : typeof user?.email === "string" && user.email.length > 0
        ? user.email
        : locale === "en"
          ? "—"
          : "—";

  const locationLabel =
    profile.city.trim().length > 0
      ? locale === "en"
        ? profile.city.trim()
        : `${profile.city.trim()}, France`
      : locale === "en"
        ? "—"
        : "—";

  const phoneLabel = profile.phone.trim().length > 0 ? profile.phone.trim() : "—";

  return (
    <>
      <div
        className="box-border flex min-h-[128px] w-full min-w-0 flex-col items-stretch justify-between gap-4 rounded-[24px] p-4 text-white sm:flex-row sm:items-center sm:p-6"
        style={{
          background: "linear-gradient(135deg, #14415E 0%, #135279 50%, #1A6FA3 100%)",
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <ProfileAvatarCircle
            imageUrl={profile.logoUrl}
            href={`/${locale}/parcours/entreprise/profil`}
            ariaLabel={
              locale === "en" ? "Add or change company logo" : "Ajouter ou modifier le logo"
            }
            placeholderClassName="bg-[#E2E8F0]/90 ring-2 ring-white/50 group-hover:bg-[#F1F5F9]"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold leading-[134%] tracking-normal text-white">
              {companyName}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium leading-[134%] text-white">
              <span className="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    d="M10 5C10 7.4965 7.2305 10.0965 6.3005 10.8995C6.21386 10.9646 6.1084 10.9999 6 10.9999C5.8916 10.9999 5.78614 10.9646 5.6995 10.8995C4.7695 10.0965 2 7.4965 2 5C2 3.93913 2.42143 2.92172 3.17157 2.17157C3.92172 1.42143 4.93913 1 6 1C7.06087 1 8.07828 1.42143 8.82843 2.17157C9.57857 2.92172 10 3.93913 10 5Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {locationLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <g clipPath="url(#clip_entreprise_dash_mail)">
                    <path
                      d="M10 2H2C1.44772 2 1 2.44772 1 3V9C1 9.55228 1.44772 10 2 10H10C10.5523 10 11 9.55228 11 9V3C11 2.44772 10.5523 2 10 2Z"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11 3.5L6.515 6.35C6.36064 6.44671 6.18216 6.49801 6 6.49801C5.81784 6.49801 5.63936 6.44671 5.485 6.35L1 3.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip_entreprise_dash_mail">
                      <rect width="12" height="12" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
                {displayEmail}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="shrink-0" aria-hidden>
                  <path
                    d="M10.4441 7.96005V9.46005C10.4446 9.5993 10.4161 9.73713 10.3603 9.86472C10.3045 9.99231 10.2227 10.1068 10.1201 10.201C10.0175 10.2951 9.89635 10.3668 9.76443 10.4114C9.63252 10.456 9.49274 10.4726 9.35406 10.46C7.81548 10.2929 6.33756 9.76712 5.03906 8.92505C3.83097 8.15738 2.80673 7.13313 2.03906 5.92505C1.19405 4.62065 0.66818 3.13555 0.504058 1.59005C0.491564 1.45178 0.507996 1.31243 0.552309 1.18086C0.596621 1.04929 0.667844 0.928393 0.761441 0.825859C0.855039 0.723325 0.968961 0.641403 1.09595 0.585309C1.22295 0.529216 1.36023 0.500179 1.49906 0.500048H2.99906C3.24171 0.49766 3.47695 0.583588 3.66094 0.741815C3.84492 0.900042 3.9651 1.11977 3.99906 1.36005C4.06237 1.84008 4.17978 2.31141 4.34906 2.76505C4.41633 2.94401 4.43089 3.13851 4.39101 3.32549C4.35113 3.51247 4.25849 3.6841 4.12406 3.82005L3.48906 4.45505C4.20084 5.70682 5.23729 6.74327 6.48906 7.45505L7.12406 6.82005C7.26 6.68562 7.43164 6.59297 7.61862 6.5531C7.8056 6.51322 8.0001 6.52778 8.17906 6.59505C8.63269 6.76432 9.10403 6.88174 9.58406 6.94505C9.82694 6.97931 10.0488 7.10165 10.2073 7.2888C10.3659 7.47594 10.4501 7.71484 10.4441 7.96005Z"
                    stroke="white"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {phoneLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <Link
            href={`/${locale}/parcours/entreprise/profil`}
            className="inline-flex h-[34px] min-w-[89px] shrink-0 items-center justify-center gap-1.5 rounded-[888px] bg-[#FFFFFF26] px-[14px] text-center text-xs font-medium leading-[18px] tracking-normal text-white transition hover:bg-[#FFFFFF36]"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="shrink-0" aria-hidden>
              <g clipPath="url(#clip_entreprise_banner_edit)">
                <path
                  d="M9.7048 3.12218C9.94713 2.87991 10.0833 2.55131 10.0833 2.20865C10.0834 1.866 9.94729 1.53736 9.70503 1.29503C9.46277 1.05271 9.13416 0.916547 8.79151 0.916504C8.44885 0.916461 8.12021 1.05254 7.87788 1.2948L1.76097 7.4131C1.65455 7.5192 1.57585 7.64984 1.5318 7.79351L0.926343 9.78818C0.914498 9.82782 0.913603 9.86992 0.923754 9.91003C0.933905 9.95013 0.954723 9.98674 0.984 10.016C1.01328 10.0452 1.04992 10.066 1.09004 10.076C1.13016 10.0861 1.17227 10.0852 1.21188 10.0733L3.20701 9.46826C3.35055 9.42461 3.48117 9.34639 3.58743 9.24047L9.7048 3.12218Z"
                  stroke="white"
                  strokeWidth="0.916667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M6.875 2.2915L8.70833 4.12484"
                  stroke="white"
                  strokeWidth="0.916667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <defs>
                <clipPath id="clip_entreprise_banner_edit">
                  <rect width="11" height="11" fill="white" />
                </clipPath>
              </defs>
            </svg>
            <span className="whitespace-nowrap">{locale === "en" ? "Edit" : "Modifier"}</span>
          </Link>
          <Link
            href={`/${locale}/parcours/entreprise/profil`}
            className="inline-flex h-[34px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[888px] bg-[#FFFFFF26] px-[14px] text-center text-xs font-medium leading-[18px] tracking-normal text-white transition hover:bg-[#FFFFFF36]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0" aria-hidden>
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M1.63636 7.45066L1.43606 6.99997L1.63623 6.54958C2.31858 5.0143 3.62614 3.84502 5.22784 3.33782C6.38091 2.97268 7.61862 2.97268 8.77169 3.33782C10.3734 3.84502 11.6809 5.01429 12.3633 6.54958L12.5635 6.99997L12.3632 7.45066C11.6809 8.98579 10.3735 10.155 8.77198 10.6622C7.61874 11.0275 6.38079 11.0275 5.22755 10.6622C3.62604 10.155 2.31865 8.98579 1.63636 7.45066ZM0.436855 6.01652L0.209536 6.52799C0.0759877 6.82847 0.0759879 7.17147 0.209537 7.47195L0.436985 7.98371C1.27184 9.86214 2.87159 11.2928 4.83124 11.9135C6.24238 12.3604 7.75715 12.3604 9.16829 11.9135C11.1279 11.2928 12.7277 9.86214 13.5625 7.98371L13.79 7.47195C13.9235 7.17147 13.9235 6.82847 13.79 6.52799L13.5627 6.01652C12.7277 4.13792 11.1278 2.70718 9.16792 2.08656C7.75701 1.63977 6.24252 1.63977 4.83161 2.08656C2.87174 2.70718 1.27179 4.13792 0.436855 6.01652ZM8.31226 6.99989C8.31226 7.72476 7.72464 8.31239 6.99976 8.31239C6.27489 8.31239 5.68727 7.72476 5.68727 6.99989C5.68727 6.27501 6.27489 5.68739 6.99976 5.68739C7.72464 5.68739 8.31226 6.27501 8.31226 6.99989ZM9.62476 6.99989C9.62476 8.44963 8.44951 9.62489 6.99976 9.62489C5.55002 9.62489 4.37477 8.44963 4.37477 6.99989C4.37477 5.55014 5.55002 4.37489 6.99976 4.37489C8.44951 4.37489 9.62476 5.55014 9.62476 6.99989Z"
                fill="#F8FAFC"
              />
            </svg>
            {locale === "en" ? "View company profile" : "Voir profil entreprise"}
          </Link>
        </div>
      </div>

      {showPendingValidationCard ? (
        <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col items-center justify-center`}>
          <EnterprisePendingValidationCard locale={locale === "en" ? "en" : "fr"} />
        </div>
      ) : (
        <EnterpriseHomeClient locale={locale} />
      )}
    </>
  );
}
