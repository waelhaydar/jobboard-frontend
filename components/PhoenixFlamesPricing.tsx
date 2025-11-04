'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card';
import { Button } from '@/lib/components/ui/button';
import { Badge } from '@/lib/components/ui/badge';
import { Flame, Check } from 'lucide-react';

interface PricingPackage {
  id: string;
  name: string;
  flames: number;
  price: number;
  description: string;
  popular?: boolean;
  features: string[];
}

const packages: PricingPackage[] = [
  {
    id: 'starter',
    name: 'Starter',
    flames: 5,
    price: 10,
    description: 'Perfect for small businesses',
    features: [
      '5 Phoenix Flames',
      'Post 5 job listings',
      '30 days validity',
      'Basic support',
      'Email notifications'
    ]
  },
  {
    id: 'professional',
    name: 'Professional',
    flames: 10,
    price: 18,
    description: 'Ideal for growing companies',
    popular: true,
    features: [
      '10 Phoenix Flames',
      'Post 10 job listings',
      '60 days validity',
      'Priority support',
      'Featured listings',
      'Analytics dashboard'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    flames: 20,
    price: 30,
    description: 'For large organizations',
    features: [
      '20 Phoenix Flames',
      'Post 20 job listings',
      '90 days validity',
      'Premium support',
      'Top featured listings',
      'Advanced analytics',
      'Custom branding'
    ]
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    flames: 25,
    price: 40,
    description: 'Maximum hiring power',
    features: [
      '25 Phoenix Flames',
      'Post 25 job listings',
      '120 days validity',
      'Dedicated account manager',
      'Premium featured listings',
      'Full analytics suite',
      'Custom branding',
      'API access'
    ]
  }
];

interface PhoenixFlamesPricingProps {
  onSelectPackage?: (pkg: PricingPackage) => void;
  currentFlames?: number;
}

export default function PhoenixFlamesPricing({ onSelectPackage, currentFlames = 0 }: PhoenixFlamesPricingProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const handleSelectPackage = (pkg: PricingPackage) => {
    setSelectedPackage(pkg.id);
    onSelectPackage?.(pkg);
  };

  return (
    <div className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Flame className="w-8 h-8 text-orange-500" />
            <h1 className="text-4xl font-bold text-foreground">Phoenix Flames Pricing</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Power your hiring with Phoenix Flames. Each flame allows you to post one job listing.
            Choose the package that fits your hiring needs.
          </p>
          {currentFlames > 0 && (
            <div className="mt-4">
              <Badge variant="secondary" className="text-sm">
                <Flame className="w-4 h-4 mr-1 text-orange-500" />
                You currently have {currentFlames} Phoenix Flames
              </Badge>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`relative transition-all duration-200 hover:shadow-lg ${
                pkg.popular ? 'border-primary shadow-md' : ''
              } ${selectedPackage === pkg.id ? 'ring-2 ring-primary' : ''}`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold">{pkg.name}</CardTitle>
                <CardDescription className="text-sm">{pkg.description}</CardDescription>

                <div className="mt-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Flame className="w-6 h-6 text-orange-500" />
                    <span className="text-3xl font-bold text-foreground">{pkg.flames}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">Phoenix Flames</div>
                </div>

                <div className="mt-4">
                  <span className="text-4xl font-bold text-foreground">${pkg.price}</span>
                  <span className="text-muted-foreground"> USD</span>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <ul className="space-y-3 mb-6">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full ${pkg.popular ? 'bg-primary hover:bg-primary/90' : ''}`}
                  variant={pkg.popular ? 'default' : 'outline'}
                  onClick={() => handleSelectPackage(pkg)}
                >
                  {selectedPackage === pkg.id ? 'Selected' : 'Select Package'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-12 text-center">
          <div className="bg-muted/50 rounded-lg p-6 max-w-4xl mx-auto">
            <h3 className="text-lg font-semibold mb-4">How Phoenix Flames Work</h3>
            <div className="grid md:grid-cols-3 gap-6 text-sm">
              <div>
                <div className="font-medium mb-2">🔥 Post Jobs</div>
                <p className="text-muted-foreground">
                  Each Phoenix Flame allows you to post one job listing on our platform.
                </p>
              </div>
              <div>
                <div className="font-medium mb-2">⏰ Validity</div>
                <p className="text-muted-foreground">
                  Job listings remain active for the specified duration based on your package.
                </p>
              </div>
              <div>
                <div className="font-medium mb-2">🔄 Flexible</div>
                <p className="text-muted-foreground">
                  Use your flames whenever you need them. No expiration on unused flames.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
