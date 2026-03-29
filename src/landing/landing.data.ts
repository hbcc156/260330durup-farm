export const PHONE_REGEX = /^01[016789]\d{7,8}$/;
export const POSTAL_REGEX = /^\d{5}$/;
export const MAX_MESSAGE_LENGTH = 4000;
export const NAME_MIN = 2;
export const NAME_MAX = 30;

const krwFormatter = new Intl.NumberFormat("ko-KR");
export const formatKrw = (value: number): string => krwFormatter.format(value);
