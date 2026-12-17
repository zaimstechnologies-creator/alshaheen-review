// Where "Copy review & continue to Google" sends customers.
// Default: Al Shaheen Auto Hub on Google Maps with the "write a review" panel opened (!12e1).
// For the most direct link, paste your Business Profile's "Ask for reviews" link
// (https://g.page/r/.../review) into NEXT_PUBLIC_GOOGLE_REVIEW_URL.
export const GOOGLE_REVIEW_URL =
  process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ||
  "https://www.google.com/maps/place//data=!4m3!3m2!1s0x39190907db8d8adb:0x66649baa60cba8f2!12e1";

export const WHATSAPP_URL =
  "https://wa.me/923441411123?text=" +
  encodeURIComponent("Hi Al Shaheen, I'd like to share some feedback about my recent visit.");
