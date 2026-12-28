import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, HelpCircle, Loader2, XCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { PaymentStatus, sanitizeOrderRef, usePaymentStatus } from '../payments/paymentStatus';
import './PaymentReturn.css';

interface StatusContent {
  tone: 'pending' | 'success' | 'error' | 'warning' | 'neutral';
  title: string;
  text: string;
  actionLabel: string;
  actionTo: string;
}

function getContent(status: PaymentStatus, timedOut: boolean): StatusContent {
  switch (status) {
    case 'authorized':
      return {
        tone: 'success',
        title: '¡Pago confirmado!',
        text: 'Recibimos tu pago con éxito. Te contactaremos por nuestros canales oficiales para coordinar la entrega de tu pedido.',
        actionLabel: 'Volver a la tienda',
        actionTo: '/'
      };
    case 'failed':
      return {
        tone: 'error',
        title: 'No pudimos procesar tu pago',
        text: 'El pago no fue autorizado y no se realizó ningún cobro. Podés intentarlo de nuevo o elegir otro método de pago.',
        actionLabel: 'Volver al checkout',
        actionTo: '/checkout'
      };
    case 'expired':
      return {
        tone: 'warning',
        title: 'El enlace de pago venció',
        text: 'El tiempo para completar el pago terminó. Tus productos siguen en el carrito para que generes un nuevo pago.',
        actionLabel: 'Volver al checkout',
        actionTo: '/checkout'
      };
    case 'unknown':
      return {
        tone: 'neutral',
        title: 'No encontramos tu pago',
        text: 'No pudimos identificar un pago con este enlace. Si ya pagaste, contactanos por nuestros canales oficiales y lo revisamos juntos.',
        actionLabel: 'Volver a la tienda',
        actionTo: '/'
      };
    case 'confirming':
    default:
      return timedOut
        ? {
            tone: 'pending',
            title: 'Seguimos confirmando tu pago',
            text: 'La confirmación está tardando más de lo normal. No pagues de nuevo: contactanos por nuestros canales oficiales y verificamos tu pedido.',
            actionLabel: 'Volver a la tienda',
            actionTo: '/'
          }
        : {
            tone: 'pending',
            title: 'Confirmando tu pago…',
            text: 'Estamos verificando el resultado con el procesador de pagos. No cierres esta ventana, puede tardar unos segundos.',
            actionLabel: 'Volver a la tienda',
            actionTo: '/'
          };
  }
}

function StatusIcon({ status, timedOut }: { status: PaymentStatus; timedOut: boolean }) {
  switch (status) {
    case 'authorized':
      return <CheckCircle2 size={44} />;
    case 'failed':
      return <XCircle size={44} />;
    case 'expired':
      return <Clock size={44} />;
    case 'unknown':
      return <HelpCircle size={44} />;
    case 'confirming':
    default:
      return timedOut ? (
        <Clock size={44} />
      ) : (
        <Loader2 size={44} className="payment-return__spinner" />
      );
  }
}

export default function PaymentReturn() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const orderRef = sanitizeOrderRef(searchParams.get('orden'));
  const { status, timedOut } = usePaymentStatus(orderRef, searchParams.get('demo'));
  const content = getContent(status, timedOut);

  useEffect(() => {
    if (status === 'authorized') {
      clearCart();
    }
  }, [status, clearCart]);

  return (
    <div className="payment-return">
      <div className="container payment-return__container">
        <section
          className={`payment-return__card payment-return__card--${content.tone}`}
          role="status"
          aria-live="polite"
        >
          <div className="payment-return__icon">
            <StatusIcon status={status} timedOut={timedOut} />
          </div>
          <h1 className="payment-return__title">{content.title}</h1>
          <p className="payment-return__text">{content.text}</p>
          {orderRef !== null && (
            <p className="payment-return__reference">
              Referencia del pedido: <strong>{orderRef}</strong>
            </p>
          )}
          <Link to={content.actionTo} className="payment-return__action">
            {content.actionLabel}
          </Link>
        </section>
      </div>
    </div>
  );
}
