import { lazy, Suspense, useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
// The home route stays eager — it's the most-landed-on page and the one that
// most benefits from zero extra waterfall. Every other route is code-split
// per-route (route-based code splitting), so a first-time visitor only pays
// for the JS of the page they actually opened.
import Index from "./pages/index";
const ServicesPage = lazy(() => import("./pages/services"));
const ConferencesPage = lazy(() => import("./pages/conferences-exhibitions"));
const AboutPage = lazy(() => import("./pages/about"));
const ContactPage = lazy(() => import("./pages/contact"));
const PortfolioPage = lazy(() => import("./pages/portfolio"));
const InsightsPage = lazy(() => import("./pages/insights"));
const InsightPage = lazy(() => import("./pages/insight"));
const ServicePage = lazy(() => import("./pages/service"));
const BusinessCardPage = lazy(() => import("./pages/business-card"));
const CardPage = lazy(() => import("./pages/card"));
const MarketplacePage = lazy(() => import("./pages/marketplace"));
const MarketplaceProductPage = lazy(() => import("./pages/marketplace-product"));
const MarketplaceCartPage = lazy(() => import("./pages/marketplace-cart"));
const MarketplaceCheckoutPage = lazy(() => import("./pages/marketplace-checkout"));
const MarketplaceCheckoutConfirmationPage = lazy(() => import("./pages/marketplace-checkout-confirmation"));
const MarketplaceRfqPage = lazy(() => import("./pages/marketplace-rfq"));
const MarketplacePlanPage = lazy(() => import("./pages/marketplace-plan"));
const AccountLoginPage = lazy(() => import("./pages/account-login"));
const AccountRegisterPage = lazy(() => import("./pages/account-register"));
const AccountOrdersPage = lazy(() => import("./pages/account-orders"));
const AccountOrderDetailPage = lazy(() => import("./pages/account-order-detail"));
const AccountRfqsPage = lazy(() => import("./pages/account-rfqs"));
const AccountRfqDetailPage = lazy(() => import("./pages/account-rfq-detail"));
const AccountAddressesPage = lazy(() => import("./pages/account-addresses"));
const AdminLoginPage = lazy(() => import("./pages/admin-login"));
const AdminDashboardPage = lazy(() => import("./pages/admin-dashboard"));
const AdminOrdersPage = lazy(() => import("./pages/admin-orders"));
const AdminOrderDetailPage = lazy(() => import("./pages/admin-order-detail"));
const PolicyPage = lazy(() => import("./pages/policy"));
const MarketplaceQuotePage = lazy(() => import("./pages/marketplace-quote"));
const AdminQuoteRequestsPage = lazy(() => import("./pages/admin-quote-requests"));
const AdminQuoteRequestDetailPage = lazy(() => import("./pages/admin-quote-request-detail"));
const AdminRfqsPage = lazy(() => import("./pages/admin-rfqs"));
const AdminRfqDetailPage = lazy(() => import("./pages/admin-rfq-detail"));
const QuotePublicPage = lazy(() => import("./pages/quote-public"));
const EventPlanPublicPage = lazy(() => import("./pages/event-plan-public"));
const AdminQuotesPage = lazy(() => import("./pages/admin-quotes"));
const AdminQuoteFormPage = lazy(() => import("./pages/admin-quote-form"));
const AdminQuoteViewPage = lazy(() => import("./pages/admin-quote-view"));
const AdminEventPlansPage = lazy(() => import("./pages/admin-event-plans"));
const AdminEventPlanDetailPage = lazy(() => import("./pages/admin-event-plan-detail"));
const AdminEventPlanQuotePage = lazy(() => import("./pages/admin-event-plan-quote"));
const AdminEventPlanItemsPage = lazy(() => import("./pages/admin-event-plan-items"));
const AdminDesignReviewsPage = lazy(() => import("./pages/admin-design-reviews"));
const AdminProductsPage = lazy(() => import("./pages/admin-products"));
const AdminProductDetailPage = lazy(() => import("./pages/admin-product-detail"));
const AdminBannersPage = lazy(() => import("./pages/admin-banners"));
const AdminCategoriesPage = lazy(() => import("./pages/admin-categories"));
const AdminSuppliersPage = lazy(() => import("./pages/admin-suppliers"));
const AdminCustomersPage = lazy(() => import("./pages/admin-customers"));
const AdminRolesPage = lazy(() => import("./pages/admin-roles"));
import { Provider } from "./components/provider";
import { AgentFeedback } from "@runablehq/website-runtime";
import { WhatsAppButton } from "./components/whatsapp-button";
import { BackToTop } from "./components/back-to-top";
import { AnalyticsListener } from "./components/analytics-listener";
import { LanguageProvider } from "./i18n";

function ScrollManager() {
  const [location] = useLocation();

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [location]);

  return null;
}

function App() {
  return (
    <Provider>
      <LanguageProvider>
        <ScrollManager />
        <AnalyticsListener />
        <Suspense fallback={<div className="min-h-[100svh] bg-[#0b1f3a]" />}>
          <Switch>
            <Route path="/" component={Index} />
            <Route path="/services" component={ServicesPage} />
            <Route path="/services/:slug" component={ServicePage} />
            <Route path="/portfolio" component={PortfolioPage} />
            <Route path="/insights" component={InsightsPage} />
            <Route path="/insights/:slug" component={InsightPage} />
            <Route path="/conferences-exhibitions" component={ConferencesPage} />
            <Route path="/about" component={AboutPage} />
            <Route path="/contact" component={ContactPage} />
            <Route path="/business-card" component={BusinessCardPage} />
            <Route path="/card" component={CardPage} />
            <Route path="/marketplace" component={MarketplacePage} />
            <Route path="/marketplace/product/:slug" component={MarketplaceProductPage} />
            <Route path="/marketplace/cart" component={MarketplaceCartPage} />
            <Route path="/marketplace/checkout" component={MarketplaceCheckoutPage} />
            <Route path="/marketplace/checkout/confirmation" component={MarketplaceCheckoutConfirmationPage} />
            <Route path="/marketplace/rfq/:productSlug" component={MarketplaceRfqPage} />
            <Route path="/marketplace/plan" component={MarketplacePlanPage} />
            <Route path="/marketplace/quote" component={MarketplaceQuotePage} />
            <Route path="/policies/:slug" component={PolicyPage} />
            <Route path="/q/:token" component={QuotePublicPage} />
            <Route path="/e/:token" component={EventPlanPublicPage} />
            <Route path="/account/login" component={AccountLoginPage} />
            <Route path="/account/register" component={AccountRegisterPage} />
            <Route path="/account/orders" component={AccountOrdersPage} />
            <Route path="/account/orders/:orderNumber" component={AccountOrderDetailPage} />
            <Route path="/account/rfqs" component={AccountRfqsPage} />
            <Route path="/account/rfqs/:id" component={AccountRfqDetailPage} />
            <Route path="/account/addresses" component={AccountAddressesPage} />
            <Route path="/admin/login" component={AdminLoginPage} />
            <Route path="/admin" component={AdminDashboardPage} />
            <Route path="/admin/orders" component={AdminOrdersPage} />
            <Route path="/admin/orders/:id" component={AdminOrderDetailPage} />
            <Route path="/admin/quote-requests" component={AdminQuoteRequestsPage} />
            <Route path="/admin/quote-requests/:id" component={AdminQuoteRequestDetailPage} />
            <Route path="/admin/rfqs" component={AdminRfqsPage} />
            <Route path="/admin/rfqs/:id" component={AdminRfqDetailPage} />
            <Route path="/admin/event-plans" component={AdminEventPlansPage} />
            <Route path="/admin/event-plans/:id" component={AdminEventPlanDetailPage} />
            <Route path="/admin/event-plans/:id/quote" component={AdminEventPlanQuotePage} />
            <Route path="/admin/quotes" component={AdminQuotesPage} />
            <Route path="/admin/quotes/new" component={AdminQuoteFormPage} />
            <Route path="/admin/quotes/:id/edit" component={AdminQuoteFormPage} />
            <Route path="/admin/quotes/:id" component={AdminQuoteViewPage} />
            <Route path="/admin/event-plan-items" component={AdminEventPlanItemsPage} />
            <Route path="/admin/design-reviews" component={AdminDesignReviewsPage} />
            <Route path="/admin/products" component={AdminProductsPage} />
            <Route path="/admin/products/:id" component={AdminProductDetailPage} />
            <Route path="/admin/banners" component={AdminBannersPage} />
            <Route path="/admin/categories" component={AdminCategoriesPage} />
            <Route path="/admin/suppliers" component={AdminSuppliersPage} />
            <Route path="/admin/customers" component={AdminCustomersPage} />
            <Route path="/admin/roles" component={AdminRolesPage} />
            <Route component={Index} />
          </Switch>
        </Suspense>
        {/* Do not remove — off by default, activated by parent iframe via postMessage */}
        {import.meta.env.DEV && <AgentFeedback />}
        <WhatsAppButton hideOn={["/business-card", "/card"]} />
        <BackToTop />
      </LanguageProvider>
    </Provider>
  );
}

export default App;
