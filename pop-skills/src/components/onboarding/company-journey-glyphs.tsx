/** 16×16 step icons — order: Entreprise, Culture, Recrutement, Contrat, Confirmation */

type Props = { step: 0 | 1 | 2 | 3 | 4; active: boolean };

export function CompanyJourneyGlyph({ step, active }: Props) {
  const common = "h-4 w-4 shrink-0";
  const stroke = "white";
  const strokeInactive = 0.35;
  const sw = 1.33333;
  const dim = !active;

  switch (step) {
    case 0:
      return (
        <svg
          className={common}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <g stroke={stroke} strokeOpacity={dim ? strokeInactive : 1}>
            <path
              d="M4 14.6668V2.66683C4 2.31321 4.14048 1.97407 4.39052 1.72402C4.64057 1.47397 4.97971 1.3335 5.33333 1.3335H10.6667C11.0203 1.3335 11.3594 1.47397 11.6095 1.72402C11.8595 1.97407 12 2.31321 12 2.66683V14.6668H4Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4.00016 8H2.66683C2.31321 8 1.97407 8.14048 1.72402 8.39052C1.47397 8.64057 1.3335 8.97971 1.3335 9.33333V13.3333C1.3335 13.687 1.47397 14.0261 1.72402 14.2761C1.97407 14.5262 2.31321 14.6667 2.66683 14.6667H4.00016"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 6H13.3333C13.687 6 14.0261 6.14048 14.2761 6.39052C14.5262 6.64057 14.6667 6.97971 14.6667 7.33333V13.3333C14.6667 13.687 14.5262 14.0261 14.2761 14.2761C14.0261 14.5262 13.687 14.6667 13.3333 14.6667H12"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.6665 4H9.33317"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.6665 6.6665H9.33317"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.6665 9.3335H9.33317"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.6665 12H9.33317"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
    case 1:
      return (
        <svg
          className={common}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <g stroke={stroke} strokeOpacity={dim ? strokeInactive : 1}>
            <path
              d="M12 21C12 21 4 14.5 4 8.5C4 5.42 6.42 3 9.5 3C11.24 3 12.91 3.81 14 5.08C15.09 3.81 16.76 3 18.5 3C21.58 3 24 5.42 24 8.5C24 14.5 16 21 16 21H12Z"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
    case 2:
      return (
        <svg
          className={common}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <g stroke={stroke} strokeOpacity={dim ? strokeInactive : 1}>
            <path
              d="M8.00016 14.6668C11.6821 14.6668 14.6668 11.6821 14.6668 8.00016C14.6668 4.31826 11.6821 1.3335 8.00016 1.3335C4.31826 1.3335 1.3335 4.31826 1.3335 8.00016C1.3335 11.6821 4.31826 14.6668 8.00016 14.6668Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 12C10.2091 12 12 10.2091 12 8C12 5.79086 10.2091 4 8 4C5.79086 4 4 5.79086 4 8C4 10.2091 5.79086 12 8 12Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M7.99984 9.33317C8.73622 9.33317 9.33317 8.73622 9.33317 7.99984C9.33317 7.26346 8.73622 6.6665 7.99984 6.6665C7.26346 6.6665 6.6665 7.26346 6.6665 7.99984C6.6665 8.73622 7.26346 9.33317 7.99984 9.33317Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
    case 3:
      return (
        <svg
          className={common}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <g stroke={stroke} strokeOpacity={dim ? strokeInactive : 1}>
            <path
              d="M9.99984 1.3335H3.99984C3.64622 1.3335 3.30708 1.47397 3.05703 1.72402C2.80698 1.97407 2.6665 2.31321 2.6665 2.66683V13.3335C2.6665 13.6871 2.80698 14.0263 3.05703 14.2763C3.30708 14.5264 3.64622 14.6668 3.99984 14.6668H11.9998C12.3535 14.6668 12.6926 14.5264 12.9426 14.2763C13.1927 14.0263 13.3332 13.6871 13.3332 13.3335V4.66683L9.99984 1.3335Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.3335 1.3335V4.00016C9.3335 4.35378 9.47397 4.69292 9.72402 4.94297C9.97407 5.19302 10.3132 5.3335 10.6668 5.3335H13.3335"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 9.99984L7.33333 11.3332L10 8.6665"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
    default:
      return (
        <svg
          className={common}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <g stroke={stroke} strokeOpacity={dim ? strokeInactive : 1}>
            <path
              d="M8.00016 14.6668C11.6821 14.6668 14.6668 11.6821 14.6668 8.00016C14.6668 4.31826 11.6821 1.3335 8.00016 1.3335C4.31826 1.3335 1.3335 4.31826 1.3335 8.00016C1.3335 11.6821 4.31826 14.6668 8.00016 14.6668Z"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 7.99984L7.33333 9.33317L10 6.6665"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      );
  }
}
