import "./globals.css";

export const metadata = {
  title: "GigShield",
  description: "AI companion for fair wages and worker safety",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
