import Image from "next/image";
import Link from "next/link";
import {
  adminHomeCopy,
  greetingFirstNameFromEmail,
  type AdminLocale,
} from "@/lib/admin-home-copy";
import type { AdminHomeDashboardData } from "@/lib/admin/admin-home-types";
import { formatAdminNumber } from "@/lib/admin/admin-home-types";

type Props = {
  locale: string;
  accountEmail: string;
  dashboardData: AdminHomeDashboardData | null;
  serviceConfigured: boolean;
};

function remoteImageUnoptimized(src: string): boolean {
  return src.endsWith(".svg") || src.includes("googleusercontent") || src.includes("dicebear.com");
}

function StatIconTalents() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path
        d="M26.25 3.75H3.75C3.05964 3.75 2.5 4.30964 2.5 5V8.75C2.5 9.44036 3.05964 10 3.75 10H26.25C26.9404 10 27.5 9.44036 27.5 8.75V5C27.5 4.30964 26.9404 3.75 26.25 3.75Z"
        stroke="#2399D4"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 9.99976V23.7498C5 24.4128 5.26339 25.0487 5.73223 25.5175C6.20107 25.9864 6.83696 26.2498 7.5 26.2498H22.5C23.163 26.2498 23.7989 25.9864 24.2678 25.5175C24.7366 25.0487 25 24.4128 25 23.7498V9.99976"
        stroke="#2399D4"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 15H17.5"
        stroke="#2399D4"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatIconEntreprises() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path
        d="M7.5 27.4998V4.99976C7.5 4.33671 7.76339 3.70083 8.23223 3.23199C8.70107 2.76315 9.33696 2.49976 10 2.49976H20C20.663 2.49976 21.2989 2.76315 21.7678 3.23199C22.2366 3.70083 22.5 4.33671 22.5 4.99976V27.4998H7.5Z"
        stroke="#047857"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 15H5C4.33696 15 3.70107 15.2634 3.23223 15.7322C2.76339 16.2011 2.5 16.837 2.5 17.5V25C2.5 25.663 2.76339 26.2989 3.23223 26.7678C3.70107 27.2366 4.33696 27.5 5 27.5H7.5"
        stroke="#047857"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 11.25H25C25.663 11.25 26.2989 11.5134 26.7678 11.9822C27.2366 12.4511 27.5 13.087 27.5 13.75V25C27.5 25.663 27.2366 26.2989 26.7678 26.7678C26.2989 27.2366 25.663 27.5 25 27.5H22.5"
        stroke="#047857"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.5 7.5H17.5" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 12.5002H17.5" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 17.4998H17.5" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 22.5H17.5" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatIconFormations() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path
        d="M15 8.75V26.25"
        stroke="#F99207"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.75 22.5C3.41848 22.5 3.10054 22.3683 2.86612 22.1339C2.6317 21.8995 2.5 21.5815 2.5 21.25V5C2.5 4.66848 2.6317 4.35054 2.86612 4.11612C3.10054 3.8817 3.41848 3.75 3.75 3.75H10C11.3261 3.75 12.5979 4.27678 13.5355 5.21447C14.4732 6.15215 15 7.42392 15 8.75C15 7.42392 15.5268 6.15215 16.4645 5.21447C17.4021 4.27678 18.6739 3.75 20 3.75H26.25C26.5815 3.75 26.8995 3.8817 27.1339 4.11612C27.3683 4.35054 27.5 4.66848 27.5 5V21.25C27.5 21.5815 27.3683 21.8995 27.1339 22.1339C26.8995 22.3683 26.5815 22.5 26.25 22.5H18.75C17.7554 22.5 16.8016 22.8951 16.0983 23.5983C15.3951 24.3016 15 25.2554 15 26.25C15 25.2554 14.6049 24.3016 13.9017 23.5983C13.1984 22.8951 12.2446 22.5 11.25 22.5H3.75Z"
        stroke="#F99207"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatIconMatchings() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <path
        d="M15 6.25006C15.0015 5.7501 14.903 5.25489 14.7103 4.79356C14.5176 4.33223 14.2345 3.9141 13.8779 3.56374C13.5212 3.21339 13.0981 2.9379 12.6334 2.75348C12.1686 2.56905 11.6718 2.47941 11.1719 2.48983C10.672 2.50025 10.1793 2.61051 9.7227 2.81415C9.26609 3.01778 8.8548 3.31066 8.51303 3.67557C8.17127 4.04048 7.90592 4.47004 7.7326 4.939C7.55927 5.40796 7.48148 5.90685 7.50378 6.40631C6.76903 6.59523 6.08691 6.94888 5.50907 7.44045C4.93123 7.93203 4.47283 8.54865 4.16859 9.24362C3.86434 9.93859 3.72223 10.6937 3.75302 11.4517C3.7838 12.2097 3.98668 12.9508 4.34628 13.6188C3.71401 14.1325 3.21681 14.7928 2.89796 15.5425C2.5791 16.2921 2.44823 17.1083 2.51674 17.92C2.58524 18.7318 2.85105 19.5145 3.29104 20.2001C3.73102 20.8857 4.33186 21.4534 5.04128 21.8538C4.95368 22.5316 5.00596 23.2202 5.19489 23.877C5.38382 24.5338 5.7054 25.1449 6.13976 25.6725C6.57412 26.2002 7.11205 26.6332 7.72031 26.9448C8.32857 27.2564 8.99425 27.44 9.67625 27.4842C10.3583 27.5285 11.0421 27.4325 11.6855 27.2021C12.3289 26.9717 12.9183 26.6118 13.4172 26.1448C13.9161 25.6777 14.314 25.1133 14.5862 24.4864C14.8585 23.8595 14.9993 23.1835 15 22.5001V6.25006Z"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 6.25006C14.9985 5.7501 15.0971 5.25489 15.2898 4.79356C15.4825 4.33223 15.7655 3.9141 16.1222 3.56374C16.4789 3.21339 16.902 2.9379 17.3667 2.75348C17.8314 2.56905 18.3283 2.47941 18.8281 2.48983C19.328 2.50025 19.8207 2.61051 20.2773 2.81415C20.734 3.01778 21.1452 3.31066 21.487 3.67557C21.8288 4.04048 22.0941 4.47004 22.2675 4.939C22.4408 5.40796 22.5186 5.90685 22.4963 6.40631C23.231 6.59523 23.9131 6.94888 24.491 7.44045C25.0688 7.93203 25.5272 8.54865 25.8315 9.24362C26.1357 9.93859 26.2778 10.6937 26.247 11.4517C26.2162 12.2097 26.0134 12.9508 25.6538 13.6188C26.286 14.1325 26.7832 14.7928 27.1021 15.5425C27.421 16.2921 27.5518 17.1083 27.4833 17.92C27.4148 18.7318 27.149 19.5145 26.709 20.2001C26.269 20.8857 25.6682 21.4534 24.9588 21.8538C25.0464 22.5316 24.9941 23.2202 24.8052 23.877C24.6162 24.5338 24.2946 25.1449 23.8603 25.6725C23.4259 26.2002 22.888 26.6332 22.2797 26.9448C21.6715 27.2564 21.0058 27.44 20.3238 27.4842C19.6418 27.5285 18.958 27.4325 18.3145 27.2021C17.6711 26.9717 17.0817 26.6118 16.5828 26.1448C16.0839 25.6777 15.686 25.1133 15.4138 24.4864C15.1416 23.8595 15.0007 23.1835 15 22.5001V6.25006Z"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.75 16.25C17.7006 15.8808 16.7841 15.2087 16.1167 14.3188C15.4492 13.4288 15.0606 12.3608 15 11.25C14.9394 12.3608 14.5508 13.4288 13.8833 14.3188C13.2159 15.2087 12.2994 15.8808 11.25 16.25"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.9985 8.125C22.3011 7.60073 22.4722 7.01102 22.4973 6.40625"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.50391 6.40625C7.52863 7.01092 7.69932 7.60062 8.00141 8.125"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.34668 13.62C4.57535 13.4338 4.82006 13.2681 5.07793 13.125"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.9229 13.125C25.1807 13.2681 25.4254 13.4338 25.6541 13.62"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.50025 22.5C6.63879 22.5004 5.79184 22.2782 5.0415 21.855"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.9587 21.855C24.2084 22.2782 23.3615 22.5004 22.5 22.5"
        stroke="#7C3AED"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronVoir() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.46967 13.0303C5.17678 12.7374 5.17678 12.2626 5.46967 11.9697L9.43934 8L5.46967 4.03033C5.17678 3.73744 5.17678 3.26256 5.46967 2.96967C5.76256 2.67678 6.23744 2.67678 6.53033 2.96967L11.0303 7.46967C11.3232 7.76256 11.3232 8.23744 11.0303 8.53033L6.53033 13.0303C6.23744 13.3232 5.76256 13.3232 5.46967 13.0303Z"
        fill="#18181B"
      />
    </svg>
  );
}

function RowChevron() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M6.75 13.5L11.25 9L6.75 4.5"
        stroke="#64748B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClockPendingIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.125 6C10.125 8.27817 8.27817 10.125 6 10.125C3.72182 10.125 1.875 8.27817 1.875 6C1.875 3.72182 3.72182 1.875 6 1.875C8.27817 1.875 10.125 3.72182 10.125 6ZM11.25 6C11.25 8.89949 8.89949 11.25 6 11.25C3.1005 11.25 0.75 8.89949 0.75 6C0.75 3.1005 3.1005 0.75 6 0.75C8.89949 0.75 11.25 3.1005 11.25 6ZM6.5625 3.375C6.5625 3.06434 6.31066 2.8125 6 2.8125C5.68934 2.8125 5.4375 3.06434 5.4375 3.375V6C5.4375 6.17705 5.52086 6.34377 5.6625 6.45L7.1625 7.575C7.41103 7.76139 7.7636 7.71103 7.95 7.4625C8.13639 7.21397 8.08603 6.86139 7.8375 6.675L6.5625 5.71875V3.375Z"
        fill="#B74906"
      />
    </svg>
  );
}

function ActivityIcon({ iconKey }: { iconKey: "cert" | "contract" | "book" | "flag" | "send" | "userCheck" }) {
  switch (iconKey) {
    case "cert":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M9.33317 12.25V11.0833C9.33317 10.4645 9.08734 9.871 8.64975 9.43342C8.21217 8.99583 7.61868 8.75 6.99984 8.75H3.49984C2.881 8.75 2.28751 8.99583 1.84992 9.43342C1.41234 9.871 1.1665 10.4645 1.1665 11.0833V12.25"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.24984 6.41667C6.5385 6.41667 7.58317 5.372 7.58317 4.08333C7.58317 2.79467 6.5385 1.75 5.24984 1.75C3.96117 1.75 2.9165 2.79467 2.9165 4.08333C2.9165 5.372 3.96117 6.41667 5.24984 6.41667Z"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.3335 6.41667L10.5002 7.58333L12.8335 5.25"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "contract":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M3.5 12.8334V2.33341C3.5 2.024 3.62292 1.72725 3.84171 1.50846C4.0605 1.28966 4.35725 1.16675 4.66667 1.16675H9.33333C9.64275 1.16675 9.9395 1.28966 10.1583 1.50846C10.3771 1.72725 10.5 2.024 10.5 2.33341V12.8334H3.5Z"
            stroke="#F99207"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3.49984 7H2.33317C2.02375 7 1.72701 7.12292 1.50821 7.34171C1.28942 7.5605 1.1665 7.85725 1.1665 8.16667V11.6667C1.1665 11.9761 1.28942 12.2728 1.50821 12.4916C1.72701 12.7104 2.02375 12.8333 2.33317 12.8333H3.49984"
            stroke="#F99207"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 5.25H11.6667C11.9761 5.25 12.2728 5.37292 12.4916 5.59171C12.7104 5.8105 12.8333 6.10725 12.8333 6.41667V11.6667C12.8333 11.9761 12.7104 12.2728 12.4916 12.4916C12.2728 12.7104 11.9761 12.8333 11.6667 12.8333H10.5"
            stroke="#F99207"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M5.8335 3.5H8.16683" stroke="#F99207" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.8335 5.83325H8.16683" stroke="#F99207" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.8335 8.16675H8.16683" stroke="#F99207" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.8335 10.5H8.16683" stroke="#F99207" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "book":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M7 4.08325V12.2499"
            stroke="#2399D4"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M1.74984 10.5C1.59513 10.5 1.44675 10.4385 1.33736 10.3291C1.22796 10.2197 1.1665 10.0714 1.1665 9.91667V2.33333C1.1665 2.17862 1.22796 2.03025 1.33736 1.92085C1.44675 1.81146 1.59513 1.75 1.74984 1.75H4.6665C5.28534 1.75 5.87883 1.99583 6.31642 2.43342C6.754 2.871 6.99984 3.46449 6.99984 4.08333C6.99984 3.46449 7.24567 2.871 7.68325 2.43342C8.12084 1.99583 8.71433 1.75 9.33317 1.75H12.2498C12.4045 1.75 12.5529 1.81146 12.6623 1.92085C12.7717 2.03025 12.8332 2.17862 12.8332 2.33333V9.91667C12.8332 10.0714 12.7717 10.2197 12.6623 10.3291C12.5529 10.4385 12.4045 10.5 12.2498 10.5H8.74984C8.28571 10.5 7.84059 10.6844 7.5124 11.0126C7.18421 11.3408 6.99984 11.7859 6.99984 12.25C6.99984 11.7859 6.81546 11.3408 6.48727 11.0126C6.15909 10.6844 5.71397 10.5 5.24984 10.5H1.74984Z"
            stroke="#2399D4"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "flag":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M2.3335 8.75008C2.3335 8.75008 2.91683 8.16675 4.66683 8.16675C6.41683 8.16675 7.5835 9.33341 9.3335 9.33341C11.0835 9.33341 11.6668 8.75008 11.6668 8.75008V1.75008C11.6668 1.75008 11.0835 2.33341 9.3335 2.33341C7.5835 2.33341 6.41683 1.16675 4.66683 1.16675C2.91683 1.16675 2.3335 1.75008 2.3335 1.75008V8.75008Z"
            stroke="#DC2626"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2.3335 12.8333V8.75"
            stroke="#DC2626"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "send":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M8.47955 12.6502C8.50171 12.7055 8.54023 12.7526 8.58995 12.7853C8.63968 12.818 8.69821 12.8347 8.7577 12.8332C8.81719 12.8317 8.8748 12.812 8.92278 12.7768C8.97076 12.7416 9.00682 12.6925 9.02613 12.6362L12.8178 1.55291C12.8365 1.50122 12.84 1.44528 12.8281 1.39165C12.8161 1.33801 12.7891 1.28889 12.7503 1.25003C12.7114 1.21117 12.6623 1.18418 12.6086 1.17222C12.555 1.16026 12.4991 1.16382 12.4474 1.18249L1.36405 4.97416C1.30775 4.99346 1.25871 5.02953 1.2235 5.07751C1.1883 5.12549 1.16861 5.18309 1.16709 5.24258C1.16556 5.30208 1.18228 5.36061 1.21498 5.41033C1.24768 5.46005 1.29481 5.49858 1.35005 5.52074L5.97588 7.37574C6.12211 7.43429 6.25498 7.52184 6.36646 7.63312C6.47794 7.74441 6.56573 7.87711 6.62455 8.02324L8.47955 12.6502Z"
            stroke="#7C3AED"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.7484 1.25244L6.3667 7.63352"
            stroke="#7C3AED"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "userCheck":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path
            d="M9.33317 12.25V11.0833C9.33317 10.4645 9.08734 9.871 8.64975 9.43342C8.21217 8.99583 7.61868 8.75 6.99984 8.75H3.49984C2.881 8.75 2.28751 8.99583 1.84992 9.43342C1.41234 9.871 1.1665 10.4645 1.1665 11.0833V12.25"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.24984 6.41667C6.5385 6.41667 7.58317 5.372 7.58317 4.08333C7.58317 2.79467 6.5385 1.75 5.24984 1.75C3.96117 1.75 2.9165 2.79467 2.9165 4.08333C2.9165 5.372 3.96117 6.41667 5.24984 6.41667Z"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.3335 6.41667L10.5002 7.58333L12.8335 5.25"
            stroke="#047857"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

function VoirLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-8 min-h-8 shrink-0 items-center gap-[5px] rounded-full border border-[#DEDEE0] py-1.5 pl-3 pr-2.5 text-sm font-medium leading-5 text-[#18181B] transition hover:bg-[#F8FAFC]"
    >
      <span>{label}</span>
      <ChevronVoir />
    </Link>
  );
}

export function AdminHomeDashboard({ locale, accountEmail, dashboardData, serviceConfigured }: Props) {
  const loc: AdminLocale = locale === "en" ? "en" : "fr";
  const t = adminHomeCopy[loc];
  const firstName = greetingFirstNameFromEmail(accountEmail);
  const base = `/${locale}/parcours/admin`;

  const s = dashboardData?.stats;
  const stats = [
    {
      label: t.stats.talents,
      value: formatAdminNumber(s?.talents ?? 0, loc),
      iconWrap: "bg-[#E5F3FF] rounded-[13.33px]",
      icon: <StatIconTalents />,
    },
    {
      label: t.stats.entreprises,
      value: formatAdminNumber(s?.entreprises ?? 0, loc),
      iconWrap: "bg-[#ECFDF5] rounded-[14px]",
      icon: <StatIconEntreprises />,
    },
    {
      label: t.stats.formations,
      value: formatAdminNumber(s?.formationsRecommendations ?? 0, loc),
      iconWrap: "bg-[#FFF7ED] rounded-[14px]",
      icon: <StatIconFormations />,
    },
    {
      label: t.stats.matchings,
      value: formatAdminNumber(s?.matchings ?? 0, loc),
      iconWrap: "bg-[#F3E8FF] rounded-[14px]",
      icon: <StatIconMatchings />,
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <h1 className="text-[24px] font-bold leading-[134%] tracking-normal text-[#14415F]">
        {t.greeting(firstName)}
      </h1>

      {!serviceConfigured ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          {t.serviceMissing}
        </p>
      ) : null}

      <section className="flex flex-wrap gap-4">
        {stats.map((s) => (
          <article
            key={s.label}
            className="flex h-24 w-full max-w-[265px] shrink-0 items-center gap-3 rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]"
          >
            <div
              className={`flex size-[60px] shrink-0 items-center justify-center ${s.iconWrap}`}
            >
              {s.icon}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-[143%] text-[#71717A]">{s.label}</p>
              <p className="text-[36px] font-extrabold leading-[112%] tracking-normal text-[#18181B]">
                {s.value}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="flex min-h-[340px] flex-col gap-4 rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
          <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="text-base font-bold leading-6 text-[#1E293B]">{t.pendingCandidates}</h2>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F50D93] text-[10px] font-bold leading-[15px] text-white">
                {dashboardData?.candidatesPreview.length ?? 0}
              </span>
            </div>
            <VoirLink href={`${base}/talents`} label={t.voir} />
          </header>
          <div className="flex flex-col gap-4">
            {!dashboardData || dashboardData.candidatesPreview.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-[#71717A]">{t.emptyPreview}</p>
            ) : (
              dashboardData.candidatesPreview.map((c) => (
                <Link
                  key={c.userId}
                  href={`${base}/talents/${c.userId}`}
                  className="flex min-h-[80px] items-center gap-4 rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] px-5 py-4 transition hover:bg-[#F1F5F9]"
                >
                  <Image
                    src={c.avatarUrl}
                    alt=""
                    width={48}
                    height={48}
                    unoptimized={remoteImageUnoptimized(c.avatarUrl)}
                    className="size-12 shrink-0 rounded-lg bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-6 text-[#1E293B]">{c.name}</p>
                    <p className="mt-0.5 text-xs font-medium leading-[134%] text-[#71717A]">
                      {c.tag} • {c.date}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1C6] px-2 py-0.5 text-xs font-medium leading-[160%] text-[#B74906]">
                      <ClockPendingIcon />
                      {t.enAttente}
                    </span>
                    <span className="hidden sm:inline-flex" aria-hidden>
                      <RowChevron />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </article>

        <article className="flex min-h-[340px] flex-col gap-4 rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
          <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="text-base font-bold leading-6 text-[#1E293B]">{t.pendingCompanies}</h2>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F50D93] text-[10px] font-bold leading-[15px] text-white">
                {dashboardData?.companiesPreview.length ?? 0}
              </span>
            </div>
            <VoirLink href={`${base}/entreprises`} label={t.voir} />
          </header>
          <div className="flex flex-col gap-4">
            {!dashboardData || dashboardData.companiesPreview.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-[#71717A]">{t.emptyPreview}</p>
            ) : (
              dashboardData.companiesPreview.map((co) => (
                <Link
                  key={co.userId}
                  href={`${base}/entreprises/${co.userId}`}
                  className="flex min-h-[80px] items-center gap-4 rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] px-5 py-4 transition hover:bg-[#F1F5F9]"
                >
                  {co.logoUrl.trim().length > 0 ? (
                    <Image
                      src={co.logoUrl}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized={remoteImageUnoptimized(co.logoUrl)}
                      className="size-12 shrink-0 rounded-lg bg-white object-cover"
                    />
                  ) : (
                    <div
                      className={`flex size-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${co.brandClass}`}
                      aria-hidden
                    >
                      {co.initials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-6 text-[#1E293B]">{co.name}</p>
                    <p className="mt-0.5 text-xs font-medium leading-[134%] text-[#71717A]">{co.line}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1C6] px-2 py-0.5 text-xs font-medium leading-[160%] text-[#B74906]">
                      <ClockPendingIcon />
                      {t.enAttente}
                    </span>
                    <span className="hidden sm:inline-flex" aria-hidden>
                      <RowChevron />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </article>
      </section>

      <article className="flex min-h-[424px] flex-col gap-4 rounded-3xl bg-white p-4 shadow-[0px_1px_2px_0px_#0000000D]">
        <header className="flex items-start justify-between gap-3">
          <h2 className="text-base font-bold leading-6 text-[#1E293B]">{t.recentActivity}</h2>
          <VoirLink href={`${base}/talents`} label={t.voir} />
        </header>
        <ul className="flex flex-col gap-0">
          {!dashboardData || dashboardData.activities.length === 0 ? (
            <li className="py-8 text-center text-sm text-[#71717A]">{t.emptyActivity}</li>
          ) : (
            dashboardData.activities.map((a, i) => (
              <li
                key={`${a.text}-${i}`}
                className={`flex items-center gap-3 py-3 ${i > 0 ? "border-t border-[#DEDEE0]" : ""}`}
              >
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full ${a.iconBg}`}
                >
                  <ActivityIcon iconKey={a.iconKey} />
                </div>
                <p className="min-w-0 flex-1 text-sm font-normal leading-[21px] tracking-normal text-[#1E293B]">
                  {a.text}
                </p>
                <span className="shrink-0 text-sm font-normal text-[#64748B]">{a.time}</span>
              </li>
            ))
          )}
        </ul>
      </article>
    </div>
  );
}
