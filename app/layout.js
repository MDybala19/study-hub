import "./globals.css";
import NavBar from "../components/NavBar";

export const metadata = {
  title: "Study Hub",
  description: "Assignment 1 - React and Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <main>{children}</main>
        </body>
    </html>
  );
}