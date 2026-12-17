# Al Shaheen Auto Hub: Google review app

Customers scan a QR code, answer two screens of tap-only questions, and Gemini writes a natural Google review from their answers. One button copies the review and opens Al Shaheen Auto Hub's Google review box, where they paste and post.

| Page | What it is |
| --- | --- |
| `/` | The customer review flow (mobile-first) |
| `/qr` | Branded QR code and printable A6 counter card, with PNG and SVG downloads |
| `/api/generate-review` | Server route that calls Gemini (the API key never reaches the browser) |

## Setup

1. Copy `.env.example` to `.env.local` and fill in:
   - `GEMINI_API_KEY`: your Google Gemini key (required for AI reviews).
   - `NEXT_PUBLIC_GOOGLE_REVIEW_URL` (recommended): in Google Business Profile, choose **Ask for reviews** and paste that link (`https://g.page/r/.../review`). If you leave it empty, customers go to your Google Maps listing with the review box open.
   - `NEXT_PUBLIC_SITE_URL`: the live address of this app, used on `/qr`.
2. `npm install`, then `npm run dev` and open http://localhost:3000

## Deploy (Vercel)

1. Push this repository to GitHub and import it in Vercel.
2. Add the environment variables above in **Project Settings → Environment Variables**.
3. Optional: point a subdomain such as `review.alshaheenautohub.com` at the project.
4. Open `https://<your-domain>/qr`, check the address, and download the QR code or counter card. Test-scan it with two or three phones before printing.

## How the reviews are written

- The server only accepts option ids it knows. It turns them into plain facts and asks Gemini (`gemini-3.5-flash-lite`, about 1 second, falling back to `gemini-3.1-flash-lite`; set `GEMINI_MODEL` to change this) for a 25 to 85 word first-person review.
- Each request picks a random voice, opening and length so reviews don't repeat. **Write another version** asks for a clearly different draft.
- The prompt forbids invented details and common AI clichés, and keeps the tone in line with the star rating.
- If Gemini is unreachable, a built-in writer builds the review from the same selections, so customers are never stuck.
- Each device can request up to 20 reviews per 10 minutes, to protect your API quota.

## Google's review policy

Google doesn't allow review gating (only asking happy customers to post) or posting reviews for customers. This app follows those rules:

- Every rating, including 1 and 2 stars, can be posted.
- The review is written only from the customer's own answers.
- The customer can edit it and always posts it themselves.

Low ratings also show a WhatsApp link to the manager, offered next to the Google button rather than in its place.

## Code structure

| Path | Purpose |
| --- | --- |
| `app/components/review/` | The flow: `ReviewFlow` (screens and bottom button), `useReviewFlow` (all state), one file per screen |
| `app/components/ui/` | Reusable pieces: `Speedometer` (rating dial), `GarageLoader` (loading story), `RoadProgress` (car on a road), `Car`, `ChoiceChip`, `Question`, `AppHeader` |
| `lib/` | Shared logic: answer options, prompt and fallback writer, QR drawing, clipboard |

UI is built with [daisyUI](https://daisyui.com) (CSS-only components on Tailwind), [react-icons](https://react-icons.github.io/react-icons/) (Lucide set) and [Motion](https://motion.dev) for animation. Animations respect the phone's reduced-motion setting.

## Editing the content

Services, highlights and question wording live in `lib/review-options.ts`. Brand colors are in the daisyUI theme at the top of `app/globals.css`.
