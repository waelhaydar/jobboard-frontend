'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import PhoenixFlamesPricing from '@components/PhoenixFlamesPricing';
import PaymentForm from '@components/PaymentForm';
import { Flame, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface PricingPackage {
  id: string;
  name: string;
  flames: number;
  price: number;
  description: string;
  popular?: boolean;
  features: string[];
}

export default function EmployerPricingPage() {
  const [selectedPackage, setSelectedPackage] = useState<PricingPackage | null>(null);
  const [currentFlames, setCurrentFlames] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    if (!session || session.user?.role !== 'employer') {
      router.push('/auth/login');
      return;
    }

    // Fetch current phoenix flames count
    fetchCurrentFlames();
  }, [session, status, router]);

  const fetchCurrentFlames = async () => {
    try {
      const response = await fetch('/api/employer/flames');
      if (response.ok) {
        const data = await response.json();
        setCurrentFlames(data.phoenixFlames || 0);
      }
    } catch (error) {
      console.error('Failed to fetch flames:', error);
    }
  };

  const handleSelectPackage = (pkg: PricingPackage) => {
    setSelectedPackage(pkg);
    setShowPayment(true);
  };

  const handlePaymentSuccess = async (paymentUrl: string) => {
    if (!selectedPackage) return;

    try {
      // Record the payment in database
      const response = await fetch('/api/employer/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageType: selectedPackage.id,
          phoenixFlames: selectedPackage.flames,
          amount: selectedPackage.price,
          currency: 'USD',
        }),
      });

      if (response.ok) {
        // Refresh flames count
        await fetchCurrentFlames();
        setShowPayment(false);
        setSelectedPackage(null);

        // Show success message or redirect
        alert('Payment successful! Your Phoenix Flames have been added to your account.');
      } else {
        throw new Error('Failed to record payment');
      }
    } catch (error) {
      console.error('Payment recording failed:', error);
      alert('Payment was successful, but there was an issue updating your account. Please contact support.');
    }
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    alert('Payment failed. Please try again.');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session || session.user?.role !== 'employer') {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/employer"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Link>
              <div className="h-6 w-px bg-border"></div>
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="font-medium">Phoenix Flames Pricing</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm">
                <Flame className="w-4 h-4 text-orange-500" />
                {currentFlames} Flames Available
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {!showPayment ? (
          <PhoenixFlamesPricing
            onSelectPackage={handleSelectPackage}
            currentFlames={currentFlames}
          />
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <button
                onClick={() => setShowPayment(false)}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Pricing
              </button>

              <div className="bg-card border border-border rounded-xl shadow-lg p-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Flame className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Complete Your Purchase</h2>
                  <p className="text-muted-foreground mt-2">You selected the <strong>{selectedPackage?.name}</strong> package</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Package:</span>
                    <span>{selectedPackage?.name}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Phoenix Flames:</span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-4 h-4 text-orange-500" />
                      {selectedPackage?.flames}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total:</span>
                    <span>${selectedPackage?.price} USD</span>
                  </div>
                </div>

                <PaymentForm
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
