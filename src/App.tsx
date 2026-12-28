import { useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from './contexts/CartContext';
import { ShoppingCart } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './views/Home';
import Checkout from './views/Checkout';
import PawPrintAnimation from './components/PawPrintAnimation';
import Harnesses from './views/Harnesses';
import Collars from './views/Collars';
import Toys from './views/Toys';
import Beds from './views/Beds';
import PetBowls from './views/PetBowls';
import Others from './views/Others';
import PrivacyPolicy from './views/PrivacyPolicy';
import TermsAndConditions from './views/TermsAndConditions';
import ShippingPolicy from './views/ShippingPolicy';
import ReturnPolicy from './views/ReturnPolicy';
import PaymentReturn from './views/PaymentReturn';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount, totalPrice } = useCart();
  const isCheckout = location.pathname === '/checkout';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-container">
      <PawPrintAnimation />
      <Navbar isCheckout={isCheckout} />
      
      <div className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/harnesses" element={<Harnesses />} />
          <Route path="/collars" element={<Collars />} />
          <Route path="/toys" element={<Toys />} />
          <Route path="/beds" element={<Beds />} />
          <Route path="/bowls" element={<PetBowls />} />
          <Route path="/others" element={<Others />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pago/retorno" element={<PaymentReturn />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/shipping" element={<ShippingPolicy />} />
          <Route path="/envios" element={<ShippingPolicy />} />
          <Route path="/returns" element={<ReturnPolicy />} />
          <Route path="/devoluciones" element={<ReturnPolicy />} />
        </Routes>
      </div>

      {!isCheckout && cartCount > 0 && (
        <div className="floating-cart">
          <button 
            onClick={() => navigate('/checkout')}
            className="floating-cart__btn"
          >
            <div className="floating-cart__icon-wrapper">
              <ShoppingCart size={24} />
              <span className="floating-cart__count">{cartCount}</span>
            </div>
            <span className="floating-cart__label">
              Pagar • C${totalPrice.toFixed(2)}
            </span>
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
