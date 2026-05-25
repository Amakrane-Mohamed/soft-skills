"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Urbanist } from "next/font/google";
import { EnterpriseOfferGridCard } from "@/components/parcours/enterprise-offer-grid-card";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

type OfferCard = {
  id: string;
  title: string;
  candidatesCount: number;
  createdAt: string;
  published: boolean;
  applicantPreviewAvatarUrls?: string[];
};

type MatchingCandidate = {
  id: string;
  fullName: string;
  role: string;
  certified: boolean;
  matchScore: number;
  avatarUrl: string;
};

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  return fallback;
}

function ArrowRightSmall() {
  return (
    <svg width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.21967 10.2803C-0.0732233 9.98744 -0.0732234 9.51256 0.21967 9.21967L4.18934 5.25L0.21967 1.28033C-0.0732237 0.987437 -0.0732237 0.512563 0.219669 0.21967C0.512563 -0.0732231 0.987436 -0.0732232 1.28033 0.21967L5.78033 4.71967C6.07322 5.01256 6.07322 5.48744 5.78033 5.78033L1.28033 10.2803C0.987437 10.5732 0.512563 10.5732 0.21967 10.2803Z"
        fill="#18181B"
      />
    </svg>
  );
}

function StatOfferIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path d="M20 25V5C20 4.33696 19.7366 3.70107 19.2678 3.23223C18.7989 2.76339 18.163 2.5 17.5 2.5H12.5C11.837 2.5 11.2011 2.76339 10.7322 3.23223C10.2634 3.70107 10 4.33696 10 5V25" stroke="#2399D4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M25 7.5H5C3.61929 7.5 2.5 8.61929 2.5 10V22.5C2.5 23.8807 3.61929 25 5 25H25C26.3807 25 27.5 23.8807 27.5 22.5V10C27.5 8.61929 26.3807 7.5 25 7.5Z" stroke="#2399D4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function StatMatchIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path d="M15.0003 6.25031C15.0017 5.75035 14.9032 5.25514 14.7105 4.79381C14.5178 4.33248 14.2348 3.91434 13.8781 3.56399C13.5214 3.21364 13.0983 2.93815 12.6336 2.75372C12.1689 2.56929 11.672 2.47965 11.1721 2.49007C10.6723 2.50049 10.1796 2.61076 9.72295 2.81439C9.26633 3.01802 8.85505 3.3109 8.51328 3.67581C8.17151 4.04072 7.90616 4.47029 7.73284 4.93925C7.55952 5.40821 7.48172 5.90709 7.50403 6.40656C6.76928 6.59548 6.08715 6.94912 5.50931 7.4407C4.93148 7.93227 4.47308 8.5489 4.16883 9.24387C3.86459 9.93884 3.72248 10.6939 3.75326 11.4519C3.78405 12.21 3.98693 12.9511 4.34653 13.6191C3.71425 14.1327 3.21706 14.7931 2.8982 15.5427C2.57934 16.2924 2.44847 17.1085 2.51698 17.9203C2.58549 18.732 2.8513 19.5147 3.29128 20.2003C3.73127 20.8859 4.33211 21.4536 5.04153 21.8541C4.95392 22.5319 5.0062 23.2204 5.19513 23.8772C5.38407 24.534 5.70565 25.1451 6.14001 25.6728C6.57437 26.2004 7.11229 26.6334 7.72055 26.945C8.32881 27.2566 8.9945 27.4402 9.6765 27.4845C10.3585 27.5287 11.0423 27.4327 11.6858 27.2023C12.3292 26.9719 12.9186 26.6121 13.4175 26.145C13.9164 25.6779 14.3142 25.1135 14.5865 24.4866C14.8587 23.8598 14.9995 23.1837 15.0003 22.5003V6.25031Z" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15 6.25031C14.9985 5.75035 15.0971 5.25514 15.2898 4.79381C15.4825 4.33248 15.7655 3.91434 16.1222 3.56399C16.4789 3.21364 16.902 2.93815 17.3667 2.75372C17.8314 2.56929 18.3283 2.47965 18.8281 2.49007C19.328 2.50049 19.8207 2.61076 20.2773 2.81439C20.734 3.01802 21.1452 3.3109 21.487 3.67581C21.8288 4.04072 22.0941 4.47029 22.2675 4.93925C22.4408 5.40821 22.5186 5.90709 22.4963 6.40656C23.231 6.59548 23.9131 6.94912 24.491 7.4407C25.0688 7.93227 25.5272 8.5489 25.8315 9.24387C26.1357 9.93884 26.2778 10.6939 26.247 11.4519C26.2162 12.21 26.0134 12.9511 25.6538 13.6191C26.286 14.1327 26.7832 14.7931 27.1021 15.5427C27.421 16.2924 27.5518 17.1085 27.4833 17.9203C27.4148 18.732 27.149 19.5147 26.709 20.2003C26.269 20.8859 25.6682 21.4536 24.9588 21.8541C25.0464 22.5319 24.9941 23.2204 24.8052 23.8772C24.6162 24.534 24.2946 25.1451 23.8603 25.6728C23.4259 26.2004 22.888 26.6334 22.2797 26.945C21.6715 27.2566 21.0058 27.4402 20.3238 27.4845C19.6418 27.5287 18.958 27.4327 18.3145 27.2023C17.6711 26.9719 17.0817 26.6121 16.5828 26.145C16.0839 25.6779 15.686 25.1135 15.4138 24.4866C15.1416 23.8598 15.0007 23.1837 15 22.5003V6.25031Z" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.75 16.25C17.7006 15.8808 16.7841 15.2087 16.1167 14.3188C15.4492 13.4288 15.0606 12.3608 15 11.25C14.9394 12.3608 14.5508 13.4288 13.8833 14.3188C13.2159 15.2087 12.2994 15.8808 11.25 16.25" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function StatCertifiedIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path d="M19.3459 16.1123L21.2397 26.7698C21.2609 26.8953 21.2433 27.0243 21.1892 27.1395C21.1351 27.2547 21.0472 27.3507 20.9371 27.4146C20.827 27.4784 20.7001 27.5072 20.5732 27.4969C20.4463 27.4867 20.3256 27.438 20.2272 27.3573L15.7522 23.9986C15.5362 23.8372 15.2737 23.75 15.0041 23.75C14.7344 23.75 14.472 23.8372 14.2559 23.9986L9.77344 27.3561C9.67509 27.4366 9.55452 27.4852 9.42781 27.4955C9.3011 27.5057 9.17428 27.4771 9.06427 27.4134C8.95426 27.3497 8.86628 27.254 8.81209 27.139C8.75789 27.024 8.74005 26.8952 8.76094 26.7698L10.6534 16.1123" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15 17.5C19.1421 17.5 22.5 14.1421 22.5 10C22.5 5.85786 19.1421 2.5 15 2.5C10.8579 2.5 7.5 5.85786 7.5 10C7.5 14.1421 10.8579 17.5 15 17.5Z" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

type Props = { locale: string };

export function EnterpriseHomeClient({ locale }: Props) {
  const isEn = locale === "en";
  const [offers, setOffers] = useState<OfferCard[]>([]);
  const [candidates, setCandidates] = useState<MatchingCandidate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [offersRes, matchingRes] = await Promise.all([
          fetch("/api/enterprise/offers"),
          fetch("/api/enterprise/matching"),
        ]);
        if (offersRes.ok) {
          const data = (await offersRes.json()) as { offers?: OfferCard[] };
          setOffers(Array.isArray(data.offers) ? data.offers : []);
        } else {
          setOffers([]);
        }
        if (matchingRes.ok) {
          const data = (await matchingRes.json()) as { candidates?: MatchingCandidate[] };
          setCandidates(Array.isArray(data.candidates) ? data.candidates : []);
        } else {
          setCandidates([]);
        }
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const topMatching = useMemo(() => [...candidates].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3), [candidates]);
  const recentOffers = useMemo(() => [...offers].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6), [offers]);

  const stats = [
    {
      label: isEn ? "Published offers" : "Offres publiées",
      value: offers.filter((o) => o.published).length,
      iconBg: "#E5F3FF",
      icon: <StatOfferIcon />,
    },
    {
      label: isEn ? "Matched candidates" : "Candidats matchés",
      value: candidates.length,
      iconBg: "#F3E8FF",
      icon: <StatMatchIcon />,
    },
    {
      label: isEn ? "Certified candidates" : "Candidats certifiés",
      value: candidates.filter((c) => c.certified).length,
      iconBg: "#ECFDF5",
      icon: <StatCertifiedIcon />,
    },
  ];

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(isEn ? "en-GB" : "fr-FR");
  };

  return (
    <>
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {stats.map((s) => (
          <article key={s.label} className="flex h-24 items-center gap-4 rounded-3xl bg-white p-[18px]">
            <span className="inline-flex size-[60px] items-center justify-center rounded-[14px]" style={{ background: s.iconBg }}>
              {s.icon}
            </span>
            <div>
              <p className={`${urbanist.className} text-sm font-medium leading-[143%] text-[#71717A]`}>{s.label}</p>
              <p className={`${urbanist.className} text-[36px] font-extrabold leading-[112%] text-[#18181B]`}>{s.value}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-3xl bg-white p-4">
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#F3E8FF]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M6.99982 2.91678C7.00051 2.68346 6.95453 2.45236 6.8646 2.23708C6.77467 2.02179 6.64259 1.82666 6.47614 1.66316C6.30969 1.49967 6.11223 1.3711 5.89537 1.28504C5.67851 1.19897 5.44662 1.15714 5.21336 1.162C4.98009 1.16686 4.75015 1.21832 4.53707 1.31335C4.32398 1.40838 4.13205 1.54506 3.97255 1.71535C3.81306 1.88564 3.68923 2.0861 3.60835 2.30495C3.52747 2.5238 3.49116 2.75661 3.50157 2.98969C3.15869 3.07786 2.84036 3.24289 2.5707 3.47229C2.30105 3.7017 2.08713 3.98945 1.94514 4.31377C1.80316 4.63809 1.73685 4.99047 1.75121 5.34421C1.76558 5.69795 1.86026 6.04379 2.02807 6.35553C1.73301 6.59524 1.50098 6.90341 1.35218 7.25324C1.20338 7.60307 1.14231 7.98396 1.17428 8.36277C1.20625 8.74158 1.3303 9.10685 1.53562 9.42679C1.74095 9.74673 2.02134 10.0117 2.3524 10.1985C2.31152 10.5148 2.33592 10.8362 2.42409 11.1427C2.51226 11.4492 2.66233 11.7343 2.86503 11.9806C3.06773 12.2268 3.31876 12.4289 3.60261 12.5743C3.88647 12.7197 4.19712 12.8054 4.51539 12.8261C4.83366 12.8467 5.15278 12.8019 5.45305 12.6944C5.75331 12.5869 6.02835 12.4189 6.26118 12.201C6.494 11.983 6.67967 11.7196 6.80671 11.4271C6.93376 11.1345 6.99948 10.819 6.99982 10.5001V2.91678Z" stroke="#7C3AED" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7.00001 2.91678C6.99932 2.68346 7.04529 2.45236 7.13523 2.23708C7.22516 2.02179 7.35723 1.82666 7.52368 1.66316C7.69013 1.49967 7.8876 1.3711 8.10446 1.28504C8.32132 1.19897 8.5532 1.15714 8.78647 1.162C9.01973 1.16686 9.24967 1.21832 9.46276 1.31335C9.67585 1.40838 9.86778 1.54506 10.0273 1.71535C10.1868 1.88564 10.3106 2.0861 10.3915 2.30495C10.4724 2.5238 10.5087 2.75661 10.4983 2.98969C10.8411 3.07786 11.1595 3.24289 11.4291 3.47229C11.6988 3.7017 11.9127 3.98945 12.0547 4.31377C12.1967 4.63809 12.263 4.99047 12.2486 5.34421C12.2342 5.69795 12.1396 6.04379 11.9718 6.35553C12.2668 6.59524 12.4988 6.90341 12.6476 7.25324C12.7964 7.60307 12.8575 7.98396 12.8255 8.36277C12.7936 8.74158 12.6695 9.10685 12.4642 9.42679C12.2589 9.74673 11.9785 10.0117 11.6474 10.1985C11.6883 10.5148 11.6639 10.8362 11.5757 11.1427C11.4876 11.4492 11.3375 11.7343 11.1348 11.9806C10.9321 12.2268 10.6811 12.4289 10.3972 12.5743C10.1134 12.7197 9.8027 12.8054 9.48444 12.8261C9.16617 12.8467 8.84705 12.8019 8.54678 12.6944C8.24651 12.5869 7.97147 12.4189 7.73865 12.201C7.50582 11.983 7.32016 11.7196 7.19311 11.4271C7.06607 11.1345 7.00035 10.819 7.00001 10.5001V2.91678Z" stroke="#7C3AED" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <h3 className={`${urbanist.className} text-base font-semibold leading-[150%] text-[#0F172A]`}>{isEn ? "Top Matching" : "Top Matching"}</h3>
          </div>
          <Link href={`/${locale}/parcours/entreprise/matching`} className={`${urbanist.className} inline-flex h-8 items-center gap-[5px] rounded-full border border-[#DEDEE0] px-[12px] py-[6px] text-sm font-medium leading-5 text-[#18181B]`}>
            {isEn ? "See all" : "Voir tout"}
            <ArrowRightSmall />
          </Link>
        </header>
        {loading ? (
          <p className={`${urbanist.className} px-2 py-6 text-sm text-[#64748B]`}>
            {isEn ? "Loading matches..." : "Chargement des matchs..."}
          </p>
        ) : topMatching.length === 0 ? (
          <div className="flex min-h-[120px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-8 text-center">
            <p className={`${urbanist.className} max-w-[360px] text-sm text-[#64748B]`}>
              {isEn
                ? "No matched candidates yet. Publish an offer and wait for validated student profiles."
                : "Aucun candidat matché pour l'instant. Publiez une offre et attendez des profils étudiants validés."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {topMatching.map((c) => (
              <article key={c.id} className="flex h-20 items-center gap-4 rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] px-5">
                <img
                  src={safeImageSrc(
                    c.avatarUrl,
                    `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(c.id)}`,
                  )}
                  alt={c.fullName}
                  className="size-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className={`${urbanist.className} truncate text-base font-bold leading-6 text-[#0F172A]`}>{c.fullName}</p>
                  <p className={`${urbanist.className} truncate text-xs font-medium leading-[134%] text-[#64748B]`}>{c.role}</p>
                </div>
                <MatchScoreRing score={c.matchScore} size={42} progressColor="#157AB4" strokeWidth={3} />
                <ArrowRightSmall />
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-4">
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-md bg-[#E5F3FF]">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
                <path d="M8.29659 10.3704V2.07415C8.29659 1.79911 8.18733 1.53533 7.99284 1.34085C7.79836 1.14637 7.53459 1.03711 7.25955 1.03711H5.18547C4.91044 1.03711 4.64666 1.14637 4.45218 1.34085C4.2577 1.53533 4.14844 1.79911 4.14844 2.07415V10.3704" stroke="#14415E" strokeWidth="1.03704" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10.3704 3.11084H2.07415C1.50141 3.11084 1.03711 3.57514 1.03711 4.14788V9.33306C1.03711 9.9058 1.50141 10.3701 2.07415 10.3701H10.3704C10.9432 10.3701 11.4075 9.9058 11.4075 9.33306V4.14788C11.4075 3.57514 10.9432 3.11084 10.3704 3.11084Z" stroke="#14415E" strokeWidth="1.03704" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <h3 className={`${urbanist.className} text-[20px] font-semibold leading-[160%] text-[#0F172A]`}>{isEn ? "Recent offers" : "Offres récentes"}</h3>
          </div>
          <Link href={`/${locale}/parcours/entreprise/mes-offres`} className={`${urbanist.className} inline-flex h-8 items-center gap-[5px] rounded-full border border-[#DEDEE0] px-[12px] py-[6px] text-sm font-medium leading-5 text-[#18181B]`}>
            {isEn ? "See all" : "Voir tout"}
            <ArrowRightSmall />
          </Link>
        </header>

        {loading ? (
          <p className={`${urbanist.className} px-2 py-6 text-sm text-[#64748B]`}>
            {isEn ? "Loading offers..." : "Chargement des offres..."}
          </p>
        ) : recentOffers.length === 0 ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-10 text-center">
            <p className={`${urbanist.className} max-w-[360px] text-sm text-[#64748B]`}>
              {isEn ? "No offers yet. Create your first job posting." : "Aucune offre pour le moment. Créez votre première offre d'emploi."}
            </p>
            <Link
              href={`/${locale}/parcours/entreprise/mes-offres?add=1`}
              className={`${urbanist.className} mt-4 inline-flex h-10 items-center justify-center rounded-full bg-[#14415F] px-6 text-sm font-semibold text-white hover:bg-[#0f3349]`}
            >
              {isEn ? "Add an offer" : "Ajouter une offre"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {recentOffers.map((offer) => (
              <EnterpriseOfferGridCard
                key={offer.id}
                title={offer.title}
                candidatesCount={offer.candidatesCount}
                createdAtLabel={formatDate(offer.createdAt)}
                published={offer.published}
                isEn={isEn}
                applicantPreviewAvatarUrls={offer.applicantPreviewAvatarUrls}
                showViewButton={false}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
