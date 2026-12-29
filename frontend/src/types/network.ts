export interface IPResponse {
  country_code?: string;
  countryCode?: string;
}

export interface Provider {
  url: string;
  parse: (d: string | IPResponse) => string | null | undefined;
  isText?: boolean;
}
