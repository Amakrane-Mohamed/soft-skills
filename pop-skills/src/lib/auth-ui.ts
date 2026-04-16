/** Shared Tailwind classes for auth inputs (login + signup). */
export const authFieldClass =
  "box-border h-[44px] w-[560px] max-w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-3 text-sm font-normal leading-5 text-[#18181B] outline-none transition placeholder:text-[#71717A] placeholder:font-normal focus:border-[#14415F] focus:ring-1 focus:ring-[#14415F]";

/** Signup card: softer fields (Figma — light fill, minimal border). */
export const signupFieldClass =
  "box-border h-12 w-full min-w-0 max-w-none rounded-[10px] border-0 bg-[#F4F4F5] px-4 py-2.5 text-sm font-normal leading-5 text-[#18181B] outline-none transition placeholder:text-[#71717A] focus:bg-[#ECECEE] focus:ring-2 focus:ring-[#14415F]/20";

/** Signup primary / Google actions — match field width (full row). */
export const signupPrimaryButtonClass =
  "mt-1 inline-flex h-[52px] w-full min-w-0 max-w-none select-none items-center justify-center rounded-3xl bg-[#14415F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0f3550] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14415F]/40 disabled:opacity-60";

export const signupGoogleButtonClass =
  "inline-flex h-14 w-full min-w-0 max-w-none items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-6 py-4 text-sm font-medium text-[#0A0348] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:border-[#E5E7EB] disabled:bg-[#FAFAFA] disabled:text-[#9CA3AF]";
