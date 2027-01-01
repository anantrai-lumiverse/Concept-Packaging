import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route, useParams } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Layout from './components/Layout';
import CustomCursor from './components/CustomCursor';
import HomePage from './pages/HomePage';

const CompanyPage = lazy(() => import('./pages/CompanyPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));

function QuestionnaireRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/products/${slug}/#questionnaire`} replace />;
}
const IndustriesPage = lazy(() => import('./pages/IndustriesPage'));
const IndustryDetailPage = lazy(() => import('./pages/IndustryDetailPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'));
const CustomersPage = lazy(() => import('./pages/CustomersPage'));
const VideosPage = lazy(() => import('./pages/VideosPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const QuotePage = lazy(() => import('./pages/QuotePage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
// const BrochuresPage = lazy(() => import('./pages/BrochuresPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <BrowserRouter>
      <Layout>
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/company" element={<CompanyPage />} />
          <Route path="/company/" element={<CompanyPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/products/:slug/" element={<ProductDetailPage />} />
          <Route path="/products/:slug/questionnaire" element={<QuestionnaireRedirect />} />
          <Route path="/products/:slug/questionnaire/" element={<QuestionnaireRedirect />} />
          <Route path="/industries" element={<IndustriesPage />} />
          <Route path="/industries/" element={<IndustriesPage />} />
          <Route path="/industries/:slug" element={<IndustryDetailPage />} />
          <Route path="/industries/:slug/" element={<IndustryDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/services/:slug/" element={<ServiceDetailPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/" element={<CustomersPage />} />
          <Route path="/videos" element={<VideosPage />} />
          <Route path="/videos/" element={<VideosPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/contact/" element={<ContactPage />} />
          <Route path="/request-a-quote" element={<QuotePage />} />
          <Route path="/request-a-quote/" element={<QuotePage />} />
          <Route path="/privacy-policy" element={<PrivacyPage />} />
          <Route path="/privacy-policy/" element={<PrivacyPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/careers/" element={<CareersPage />} />
          <Route path="/thank-you" element={<ThankYouPage />} />
          <Route path="/thank-you/" element={<ThankYouPage />} />
          {/* <Route path="/brochures" element={<BrochuresPage />} /> */}
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Layout>
      </BrowserRouter>
    </MotionConfig>
  );
}
