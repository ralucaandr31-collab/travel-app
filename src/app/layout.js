import SessionWrapper from '@/components/SessionWrapper'
import './globals.css'

export const metadata = { title: 'Travel Mood Board' }

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>
        <SessionWrapper>{children}</SessionWrapper>
      </body>
    </html>
  )
}