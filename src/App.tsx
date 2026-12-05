import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { isLang, isPage, resolveLang } from './i18n'
import { LanguageProvider } from './i18n/LanguageProvider'
import { SnowProvider } from './lib/SnowProvider'
import { Layout } from './components/Layout'

const Home = lazy(() => import('./pages/Home'))
const Education = lazy(() => import('./pages/Education'))
const Subjects = lazy(() => import('./pages/Subjects'))
const Activities = lazy(() => import('./pages/Activities'))
const Projects = lazy(() => import('./pages/Projects'))
const Plans = lazy(() => import('./pages/Plans'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

function RootRedirect() {
  return <Navigate to={`/${resolveLang()}/`} replace />
}

/** Validates the language segment; an invalid one redirects to the same page in the resolved language. */
function LangRoute() {
  const { lang, '*': rest = '' } = useParams()
  if (!isLang(lang)) {
    const page = isPage(lang) ? lang : rest
    return <Navigate to={`/${resolveLang()}/${page}`} replace />
  }
  return (
    <LanguageProvider lang={lang}>
      <Layout>
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="education" element={<Education />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="activities" element={<Activities />} />
            <Route path="projects" element={<Projects />} />
            <Route path="plans" element={<Plans />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </LanguageProvider>
  )
}

export default function App() {
  return (
    <SnowProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/:lang/*" element={<LangRoute />} />
        </Routes>
      </HashRouter>
    </SnowProvider>
  )
}
